import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import Replicate, { type FileOutput } from "replicate";
import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { MUSIC_MODEL, promptSchema } from "@/lib/ai";
import { logError } from "@/lib/log-error";

export const maxDuration = 300;

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }
        if (!process.env.REPLICATE_API_TOKEN) {
            return new NextResponse("Replicate API token not configured", { status: 500 });
        }
        const body = await req.json().catch(() => null);
        const request = promptSchema.safeParse(body);
        if (!request.success) {
            return new NextResponse("Prompt is required", { status: 400 });
        }
        const [freeTrial, isPro] = await Promise.all([checkApiLimit(), checkSubscription()]);
        if (!freeTrial && !isPro) {
            return new NextResponse("Free trial has expired.", { status: 403 });
        }

        const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });
        // Riffusion reads its prompt from `prompt_a`.
        const output = (await replicate.run(MUSIC_MODEL, {
            input: { prompt_a: request.data.prompt },
        })) as { audio?: FileOutput };
        if (!output?.audio) {
            throw new Error("The music model returned no audio");
        }
        // Replicate's file URLs expire after an hour, so send the audio inline.
        const audio = await output.audio.blob();
        const base64Audio = Buffer.from(await audio.arrayBuffer()).toString("base64");

        if (!isPro) {
            await increaseApiLimit();
        }
        return NextResponse.json({ audio: `data:${audio.type || "audio/mpeg"};base64,${base64Audio}` });
    } catch (error) {
        logError("[MUSIC_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
