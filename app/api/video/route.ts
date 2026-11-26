import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import Replicate, { type FileOutput } from "replicate";
import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { VIDEO_MODEL, promptSchema } from "@/lib/ai";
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
        const output = (await replicate.run(VIDEO_MODEL, {
            input: { prompt: request.data.prompt },
        })) as FileOutput[];
        const video = output?.[0]?.url().toString();
        if (!video) {
            throw new Error("The video model returned no video");
        }

        if (!isPro) {
            await increaseApiLimit();
        }
        return NextResponse.json({ video });
    } catch (error) {
        logError("[VIDEO_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
