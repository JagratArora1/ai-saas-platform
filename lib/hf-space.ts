import * as z from "zod";

// A small client for the Gradio HTTP API of public Hugging Face Spaces
// (https://www.gradio.app/guides/querying-gradio-apps-with-curl), using plain
// fetch: POST the inputs to start a job, read the job's result from a
// server-sent event stream, then download the output file while the Space
// still keeps it. Everything a Space sends back is treated as untrusted.

export type SpaceMediaType = "audio/wav" | "video/mp4";

export type Space = {
    /** The Space's own host, for example "hysts-zeroscope-v2.hf.space". */
    host: string;
    /** The Gradio API name without its slash, for example "run". */
    endpoint: string;
    /** The kind of file the endpoint returns. The downloaded bytes must match it. */
    mediaType: SpaceMediaType;
};

export type SpaceCallOptions = {
    /** A Hugging Face access token. Without one the Space is called anonymously. */
    token?: string;
    /** Aborts every request, for example AbortSignal.timeout(). */
    signal: AbortSignal;
    /** The largest output file accepted, in bytes. */
    maxBytes: number;
    /** Replaces the global fetch in tests. */
    fetch?: (url: string, init: RequestInit) => Promise<Response>;
};

/** The Space cannot produce a result now: quota used up, queue full, asleep, too slow or unreachable. */
export class SpaceUnavailableError extends Error {
    name = "SpaceUnavailableError";
}

/** The Space answered with something this client does not accept. */
export class SpaceResponseError extends Error {
    name = "SpaceResponseError";
}

export type SseEvent = { event: string; data: string };

const MAX_JSON_BYTES = 10_000;
const MAX_STREAM_BYTES = 1_000_000;

const jobSchema = z.object({ event_id: z.string().regex(/^[\w-]{1,128}$/) });
// The endpoint's outputs. The first one is the generated file.
const resultSchema = z.tuple([z.object({ url: z.string().max(2_048) })], z.unknown());

/** Runs one job on the Space and returns the bytes of the file it generated. */
export async function generateWithSpace(
    space: Space,
    input: Record<string, unknown>,
    options: SpaceCallOptions,
): Promise<Uint8Array> {
    const send = options.fetch ?? fetch;
    const token = options.token?.trim();
    const auth: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
    const common = { signal: options.signal, redirect: "error" } as const;
    const api = `https://${space.host}/gradio_api/call`;

    const submitted = await request(send, "job request", `${api}/v2/${space.endpoint}`, {
        ...common,
        method: "POST",
        headers: { ...auth, "Content-Type": "application/json" },
        body: JSON.stringify(input),
    });
    const job = jobSchema.safeParse(
        parseJson(new TextDecoder().decode(await readBody(submitted, "job response", MAX_JSON_BYTES))),
    );
    if (!job.success) {
        throw new SpaceResponseError("The Space returned no event ID");
    }

    const stream = await request(send, "result stream", `${api}/${space.endpoint}/${job.data.event_id}`, {
        ...common,
        headers: { ...auth, Accept: "text/event-stream" },
    });
    const fileUrl = await readResultUrl(stream, space.host);

    const file = await request(send, "file download", fileUrl.href, { ...common, headers: auth });
    const bytes = await readBody(file, "output file", options.maxBytes);
    if (!SIGNATURES[space.mediaType](bytes)) {
        throw new SpaceResponseError(`The output file is not ${space.mediaType}`);
    }
    return bytes;
}

/**
 * Splits the complete server-sent events off the front of `buffer` and returns
 * them with the unparsed rest, which the caller prepends to the next chunk.
 */
export function takeSseEvents(buffer: string): { events: SseEvent[]; rest: string } {
    // A trailing "\r" may be the first half of a "\r\n" split across chunks.
    const held = buffer.endsWith("\r") ? "\r" : "";
    const text = buffer.slice(0, buffer.length - held.length).replace(/\r\n?/g, "\n");
    const blocks = text.split("\n\n");
    const rest = blocks.pop() ?? "";
    return { events: blocks.flatMap(parseSseBlock), rest: rest + held };
}

function parseSseBlock(block: string): SseEvent[] {
    let event = "message";
    const data: string[] = [];
    for (const line of block.split("\n")) {
        if (line === "" || line.startsWith(":")) {
            continue;
        }
        const colon = line.indexOf(":");
        const field = colon === -1 ? line : line.slice(0, colon);
        const value = colon === -1 ? "" : line.slice(colon + 1).replace(/^ /, "");
        if (field === "event") {
            event = value;
        } else if (field === "data") {
            data.push(value);
        }
    }
    // As in browsers, an event without data is not dispatched.
    return data.length === 0 ? [] : [{ event, data: data.join("\n") }];
}

/**
 * Returns the URL only if it points at the Space's own Gradio file route, so a
 * forged result cannot point the server at another address (SSRF).
 */
export function allowedFileUrl(value: string, host: string): URL | null {
    let url: URL;
    try {
        url = new URL(value);
    } catch {
        return null;
    }
    const sameHost =
        url.protocol === "https:" && url.host === host && url.username === "" && url.password === "";
    // `pathname` is normalised, so "/gradio_api/file=/../../x" has become "/x".
    return sameHost && url.pathname.startsWith("/gradio_api/file=") ? url : null;
}

async function readResultUrl(response: Response, host: string): Promise<URL> {
    const reader = bodyReader(response, "result stream");
    const decoder = new TextDecoder();
    let buffer = "";
    let size = 0;
    try {
        for (;;) {
            const chunk = await readChunk(reader, "result stream");
            if (chunk) {
                size += chunk.byteLength;
                if (size > MAX_STREAM_BYTES) {
                    throw new SpaceResponseError("The result stream is too long");
                }
            }
            // At the end, a blank line flushes an event the Space left unterminated.
            const parsed = takeSseEvents(
                chunk ? buffer + decoder.decode(chunk, { stream: true }) : `${buffer}${decoder.decode()}\n\n`,
            );
            buffer = parsed.rest;
            for (const { event, data } of parsed.events) {
                if (event === "complete") {
                    return resultUrl(data, host);
                }
                // A failed job, including a used-up ZeroGPU quota. The text is
                // untrusted, so it is capped and escaped before it can be logged.
                if (event === "error") {
                    throw new SpaceUnavailableError(`The Space reported an error: ${JSON.stringify(data.slice(0, 300))}`);
                }
                // Anything else, such as "heartbeat" or "generating", means keep waiting.
            }
            if (!chunk) {
                throw new SpaceUnavailableError("The result stream ended without a result");
            }
        }
    } finally {
        void reader.cancel().catch(() => undefined);
    }
}

function resultUrl(data: string, host: string): URL {
    const result = resultSchema.safeParse(parseJson(data));
    if (!result.success) {
        throw new SpaceResponseError("The result is not a file");
    }
    const url = allowedFileUrl(result.data[0].url, host);
    if (!url) {
        throw new SpaceResponseError("The result URL is not a file on the Space");
    }
    return url;
}

async function request(
    send: (url: string, init: RequestInit) => Promise<Response>,
    label: string,
    url: string,
    init: RequestInit,
): Promise<Response> {
    let response: Response;
    try {
        response = await send(url, init);
    } catch (error) {
        throw new SpaceUnavailableError(`The ${label} failed: ${describe(error)}`);
    }
    if (response.ok) {
        return response;
    }
    await response.body?.cancel().catch(() => undefined);
    // 429 is a rate limit or quota; 5xx a Space that is asleep, starting or overloaded.
    const unavailable = response.status === 429 || response.status >= 500;
    const message = `The ${label} answered HTTP ${response.status}`;
    throw unavailable ? new SpaceUnavailableError(message) : new SpaceResponseError(message);
}

async function readBody(response: Response, label: string, maxBytes: number): Promise<Uint8Array> {
    const tooLarge = `The ${label} is larger than ${maxBytes} bytes`;
    if (Number(response.headers.get("content-length")) > maxBytes) {
        await response.body?.cancel().catch(() => undefined);
        throw new SpaceResponseError(tooLarge);
    }
    const reader = bodyReader(response, label);
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (let chunk = await readChunk(reader, label); chunk; chunk = await readChunk(reader, label)) {
        size += chunk.byteLength;
        if (size > maxBytes) {
            await reader.cancel().catch(() => undefined);
            throw new SpaceResponseError(tooLarge);
        }
        chunks.push(chunk);
    }
    const body = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
        body.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return body;
}

function bodyReader(response: Response, label: string): ReadableStreamDefaultReader<Uint8Array> {
    if (!response.body) {
        throw new SpaceResponseError(`The ${label} has no body`);
    }
    return response.body.getReader();
}

async function readChunk(
    reader: ReadableStreamDefaultReader<Uint8Array>,
    label: string,
): Promise<Uint8Array | undefined> {
    try {
        const { done, value } = await reader.read();
        return done ? undefined : value;
    } catch (error) {
        throw new SpaceUnavailableError(`Reading the ${label} failed: ${describe(error)}`);
    }
}

// The error's name and cause code only: undici puts an invalid header's value,
// which could be the token, into the message.
function describe(error: unknown): string {
    if (!(error instanceof Error)) {
        return "unknown error";
    }
    const cause = error.cause;
    const code =
        cause instanceof Error && "code" in cause && typeof cause.code === "string" ? ` (${cause.code})` : "";
    return error.name + code;
}

function parseJson(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return undefined;
    }
}

const ascii = (bytes: Uint8Array, start: number, end: number) =>
    String.fromCharCode(...bytes.subarray(start, end));

// File signatures, so only the expected kind of file reaches the browser.
const SIGNATURES: Record<SpaceMediaType, (bytes: Uint8Array) => boolean> = {
    "audio/wav": (bytes) => ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WAVE",
    "video/mp4": (bytes) => ascii(bytes, 4, 8) === "ftyp",
};
