import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { refundOnFailure, reserveApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { MAX_MEDIA_BYTES, MUSIC_SECONDS, MUSIC_SPACE, SPACE_TIMEOUT_MS, promptSchema } from "@/lib/ai";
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
        const audio = await refundOnFailure(reserved, () =>
            generateWithSpace(
                MUSIC_SPACE,
                { variant_key: "small-music", prompt: request.data.prompt, duration: MUSIC_SECONDS },
                { token: process.env.HF_TOKEN, signal: AbortSignal.timeout(SPACE_TIMEOUT_MS), maxBytes: MAX_MEDIA_BYTES },
            ),
        );

        // The Space deletes its files after a while, so send the audio inline.
        const base64Audio = Buffer.from(audio).toString("base64");
        return NextResponse.json({ audio: `data:${MUSIC_SPACE.mediaType};base64,${base64Audio}` });
    } catch (error) {
        console.error("[MUSIC_ERROR]", error instanceof Error ? `${error.name}: ${error.message}` : "Non-Error value thrown");
        if (error instanceof SpaceUnavailableError) {
            return new NextResponse("Free generation quota reached or the service is busy. Please try again later.", { status: 503 });
        }
        return new NextResponse("Internal Error", { status: 500 });
    }
}
