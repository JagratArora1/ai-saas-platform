import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
    allowedFileUrl,
    generateWithSpace,
    SpaceResponseError,
    SpaceUnavailableError,
    takeSseEvents,
    type Space,
} from "./hf-space.ts";

// No test touches the network: generateWithSpace gets a fake fetch.

const HOST = "example-space.hf.space";
const SPACE: Space = { host: HOST, endpoint: "run", mediaType: "video/mp4" };
const FILE_URL = `https://${HOST}/gradio_api/file=/tmp/gradio/abc/video.mp4`;
// "ftyp" at byte 4 marks an MP4 file.
const MP4 = new Uint8Array([0, 0, 0, 24, ...new TextEncoder().encode("ftypisom"), 0, 0, 2, 0]);

const complete = (url: string) => `event: complete\ndata: ${JSON.stringify([{ path: "/tmp/x", url, meta: { _type: "gradio.FileData" } }])}\n\n`;

function sse(...chunks: string[]): Response {
    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
        start(controller) {
            for (const chunk of chunks) {
                controller.enqueue(encoder.encode(chunk));
            }
            controller.close();
        },
    });
    return new Response(body, { headers: { "Content-Type": "text/event-stream" } });
}

type Handlers = { submit?: () => Response; stream?: () => Response; file?: () => Response };

function fakeSpace(handlers: Handlers = {}) {
    const calls: { url: string; init: RequestInit }[] = [];
    const fetch = async (url: string, init: RequestInit): Promise<Response> => {
        calls.push({ url, init });
        if (init.signal?.aborted) {
            throw init.signal.reason;
        }
        if (url === `https://${HOST}/gradio_api/call/v2/run`) {
            return handlers.submit?.() ?? new Response(JSON.stringify({ event_id: "abc123" }));
        }
        if (url === `https://${HOST}/gradio_api/call/run/abc123`) {
            return handlers.stream?.() ?? sse("event: heartbeat\ndata: null\n\n", complete(FILE_URL));
        }
        if (url.startsWith(`https://${HOST}/gradio_api/file=`)) {
            return handlers.file?.() ?? new Response(MP4);
        }
        throw new Error(`Unexpected request to ${url}`);
    };
    return { calls, fetch };
}

const run = (fake: ReturnType<typeof fakeSpace>, options: { token?: string; signal?: AbortSignal; maxBytes?: number } = {}) =>
    generateWithSpace(SPACE, { prompt: "a fish" }, {
        token: options.token,
        signal: options.signal ?? new AbortController().signal,
        maxBytes: options.maxBytes ?? 1_000,
        fetch: fake.fetch,
    });

describe("takeSseEvents", () => {
    it("parses Gradio's heartbeat and complete events", () => {
        const { events, rest } = takeSseEvents("event: heartbeat\ndata: null\n\nevent: complete\ndata: [1]\n\n");
        assert.deepEqual(events, [
            { event: "heartbeat", data: "null" },
            { event: "complete", data: "[1]" },
        ]);
        assert.equal(rest, "");
    });

    it("keeps an unfinished event for the next chunk", () => {
        const first = takeSseEvents("event: heartbeat\ndata: null\n\nevent: complete\ndata: [1");
        assert.deepEqual(first.events, [{ event: "heartbeat", data: "null" }]);
        const second = takeSseEvents(`${first.rest}]\n\n`);
        assert.deepEqual(second.events, [{ event: "complete", data: "[1]" }]);
    });

    it("handles CRLF line endings, also when a CRLF is split between chunks", () => {
        const first = takeSseEvents("event: complete\r\ndata: [1]\r\n\r");
        assert.deepEqual(first.events, []);
        const second = takeSseEvents(`${first.rest}\n`);
        assert.deepEqual(second.events, [{ event: "complete", data: "[1]" }]);
    });

    it("joins multi-line data and skips comments and events without data", () => {
        const { events } = takeSseEvents(": keep-alive\n\nevent: heartbeat\n\nevent: x\ndata: a\ndata:b\n\ndata: plain\n\n");
        assert.deepEqual(events, [
            { event: "x", data: "a\nb" },
            { event: "message", data: "plain" },
        ]);
    });
});

describe("allowedFileUrl", () => {
    it("accepts a file on the Space's own Gradio file route", () => {
        assert.equal(allowedFileUrl(FILE_URL, HOST)?.href, FILE_URL);
    });

    it("rejects every other address, so a forged result cannot redirect the server", () => {
        const rejected = [
            `http://${HOST}/gradio_api/file=/tmp/x.mp4`,
            "https://other-space.hf.space/gradio_api/file=/tmp/x.mp4",
            `https://${HOST}.evil.example/gradio_api/file=/tmp/x.mp4`,
            `https://${HOST}@evil.example/gradio_api/file=/tmp/x.mp4`,
            `https://user:pass@${HOST}/gradio_api/file=/tmp/x.mp4`,
            `https://${HOST}:8443/gradio_api/file=/tmp/x.mp4`,
            `https://evil.example/?next=https://${HOST}/gradio_api/file=/tmp/x.mp4`,
            `https://${HOST}/gradio_api/call/run`,
            `https://${HOST}/gradio_api/file=/../../internal`,
            `https://${HOST}/gradio_api/file=/%2e%2e/%2E%2E/internal`,
            "http://169.254.169.254/latest/meta-data/",
            "file:///etc/passwd",
            "//evil.example/gradio_api/file=/x",
            "not a url",
        ];
        for (const url of rejected) {
            assert.equal(allowedFileUrl(url, HOST), null, url);
        }
    });
});

describe("generateWithSpace", () => {
    it("starts a job, waits for its result and downloads the file", async () => {
        const fake = fakeSpace({
            // The complete event arrives split across chunks, and its blank line is missing.
            stream: () => sse("event: heartbeat\ndata: null\n\nevent: comp", complete(FILE_URL).slice(11).trimEnd()),
        });
        const bytes = await run(fake);
        assert.deepEqual(bytes, MP4);
        assert.deepEqual(
            fake.calls.map(({ url, init }) => [init.method ?? "GET", url]),
            [
                ["POST", `https://${HOST}/gradio_api/call/v2/run`],
                ["GET", `https://${HOST}/gradio_api/call/run/abc123`],
                ["GET", FILE_URL],
            ],
        );
        assert.deepEqual(JSON.parse(String(fake.calls[0]?.init.body)), { prompt: "a fish" });
        for (const { init } of fake.calls) {
            assert.equal(new Headers(init.headers).has("Authorization"), false);
            assert.equal(init.redirect, "error");
        }
    });

    it("sends a token as a bearer header when one is set", async () => {
        const fake = fakeSpace();
        await run(fake, { token: " test-token\n" });
        for (const { init } of fake.calls) {
            assert.equal(new Headers(init.headers).get("Authorization"), "Bearer test-token");
        }
    });

    it("reports an error event, such as a used-up quota, as unavailable", async () => {
        const fake = fakeSpace({ stream: () => sse('event: error\ndata: "You have exceeded your free GPU quota"\n\n') });
        await assert.rejects(run(fake), (error) => error instanceof SpaceUnavailableError && error.message.includes("quota"));
    });

    it("reports 429 and 5xx answers as unavailable and other failures as bad responses", async () => {
        for (const [status, expected] of [
            [429, SpaceUnavailableError],
            [503, SpaceUnavailableError],
            [404, SpaceResponseError],
        ] as const) {
            const fake = fakeSpace({ submit: () => new Response("no", { status }) });
            await assert.rejects(run(fake), expected, String(status));
        }
    });

    it("rejects an event ID that is not a plain token", async () => {
        const fake = fakeSpace({ submit: () => new Response(JSON.stringify({ event_id: "../../admin" })) });
        await assert.rejects(run(fake), SpaceResponseError);
        assert.equal(fake.calls.length, 1);
    });

    it("never fetches a result URL outside the Space", async () => {
        const fake = fakeSpace({ stream: () => sse(complete("http://169.254.169.254/latest/meta-data/")) });
        await assert.rejects(run(fake), SpaceResponseError);
        assert.equal(fake.calls.length, 2);
    });

    it("rejects a result that is not a file", async () => {
        const fake = fakeSpace({ stream: () => sse('event: complete\ndata: ["just text"]\n\n') });
        await assert.rejects(run(fake), SpaceResponseError);
    });

    it("fails as unavailable when the stream ends without a result", async () => {
        const fake = fakeSpace({ stream: () => sse("event: heartbeat\ndata: null\n\n") });
        await assert.rejects(run(fake), SpaceUnavailableError);
    });

    it("rejects files larger than maxBytes, declared or streamed", async () => {
        const big = new Uint8Array(2_000);
        big.set(MP4);
        for (const file of [
            () => new Response(big, { headers: { "Content-Length": "2000" } }),
            () => new Response(big),
        ]) {
            await assert.rejects(run(fakeSpace({ file }), { maxBytes: 1_000 }), SpaceResponseError);
        }
    });

    it("rejects a file that is not of the Space's media type", async () => {
        const fake = fakeSpace({ file: () => new Response("<html><script>alert(1)</script></html>") });
        await assert.rejects(run(fake), SpaceResponseError);
    });

    it("stops at the deadline", async () => {
        const fake = fakeSpace();
        const signal = AbortSignal.abort(new DOMException("The operation timed out", "TimeoutError"));
        await assert.rejects(run(fake, { signal }), (error) => error instanceof SpaceUnavailableError && error.message.includes("TimeoutError"));
    });

    it("keeps the token out of error messages", async () => {
        const fetch = async (): Promise<Response> => {
            throw new TypeError('Headers.append: "Bearer test-token" is an invalid header value.');
        };
        const error = await generateWithSpace(SPACE, {}, { token: "test-token", signal: new AbortController().signal, maxBytes: 1_000, fetch }).catch((e: unknown) => e);
        assert.ok(error instanceof SpaceUnavailableError);
        assert.equal(error.message.includes("test-token"), false);
    });
});
