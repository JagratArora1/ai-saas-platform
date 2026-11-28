import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { refundOnFailure, reserveApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { MAX_MEDIA_BYTES, SPACE_TIMEOUT_MS, VIDEO_FRAMES, VIDEO_SPACE, VIDEO_STEPS, promptSchema } from "@/lib/ai";
import { generateWithSpace, SpaceUnavailableError } from "@/lib/hf-space";

export const maxDuration = 120;

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }
        const body = await req.json().catch(() => null);
        const request = promptSchema.safeParse(body);
        if (!request.success) {
            return new NextResponse("Prompt is required", { status: 400 });
        }
        // Free users spend a generation before the paid call; it is given back if the call fails.
        const isPro = await checkSubscription();
        const reserved = isPro ? false : await reserveApiLimit();
        if (!isPro && !reserved) {
            return new NextResponse("Free trial has expired.", { status: 403 });
        }

        // HF_TOKEN is optional: without it the Space runs on a small shared anonymous quota.
        // The Space uses the seed as given, so pick a new one, or a prompt always gives the same video.
        const video = await refundOnFailure(reserved, () =>
            generateWithSpace(
                VIDEO_SPACE,
                {
                    prompt: request.data.prompt,
                    seed: Math.floor(Math.random() * 2 ** 31),
                    num_frames: VIDEO_FRAMES,
                    num_inference_steps: VIDEO_STEPS,
                },
                { token: process.env.HF_TOKEN, signal: AbortSignal.timeout(SPACE_TIMEOUT_MS), maxBytes: MAX_MEDIA_BYTES },
            ),
        );

        // The Space deletes its files after a while, so send the video inline.
        const base64Video = Buffer.from(video).toString("base64");
        return NextResponse.json({ video: `data:${VIDEO_SPACE.mediaType};base64,${base64Video}` });
    } catch (error) {
        console.error("[VIDEO_ERROR]", error instanceof Error ? `${error.name}: ${error.message}` : "Non-Error value thrown");
        if (error instanceof SpaceUnavailableError) {
            return new NextResponse("Free generation quota reached or the service is busy. Please try again later.", { status: 503 });
        }
        return new NextResponse("Internal Error", { status: 500 });
    }
}
