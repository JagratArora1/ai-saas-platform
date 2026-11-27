import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import OpenAI from "openai";
import { increaseApiLimit, checkApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { IMAGE_MODEL, imageRequestSchema } from "@/lib/ai";
import { logError } from "@/lib/log-error";

export const maxDuration = 120;

export async function POST(req: Request) {
    try {
        const { userId } = await auth();
        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }
        if (!process.env.OPENAI_API_KEY) {
            return new NextResponse("OpenAI API Key not configured", { status: 500 });
        }
        const body = await req.json().catch(() => null);
        const request = imageRequestSchema.safeParse(body);
        if (!request.success) {
            return new NextResponse("Prompt, amount and resolution are required", { status: 400 });
        }
        const { prompt, amount, resolution } = request.data;
        const [freeTrial, isPro] = await Promise.all([checkApiLimit(), checkSubscription()]);
        if (!freeTrial && !isPro) {
            return new NextResponse("Free trial has expired.", { status: 403 });
        }

        // GPT Image models return base64 data, not hosted URLs. JPEG keeps the
        // response well under Vercel's 4.5 MB function response limit.
        const openai = new OpenAI();
        const response = await openai.images.generate({
            model: IMAGE_MODEL,
            prompt,
            n: amount,
            size: resolution,
            quality: "medium",
            output_format: "jpeg",
            output_compression: 80,
        });
        const images = (response.data ?? []).flatMap((image) =>
            image.b64_json ? [`data:image/jpeg;base64,${image.b64_json}`] : image.url ? [image.url] : [],
        );
        if (images.length === 0) {
            throw new Error("The image model returned no images");
        }

        if (!isPro) {
            await increaseApiLimit();
        }
        return NextResponse.json(images);
    } catch (error) {
        logError("[IMAGE_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
