import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import OpenAI from "openai";
import { refundOnFailure, reserveApiLimit } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";
import { CHAT_MODEL, chatMessagesSchema } from "@/lib/ai";
import { logError } from "@/lib/log-error";

export const maxDuration = 60;

const instructionMessage = {
    role: "system",
    content: "You are a code generator. You must answer only in markdown snippets. Use code comments for explanation",
} as const;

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
        const messages = chatMessagesSchema.safeParse(body?.messages);
        if (!messages.success) {
            return new NextResponse("Messages are required", { status: 400 });
        }
        // Free users spend a generation before the paid call; it is given back if the call fails.
        const isPro = await checkSubscription();
        const reserved = isPro ? false : await reserveApiLimit();
        if (!isPro && !reserved) {
            return new NextResponse("Free trial has expired.", { status: 403 });
        }

        const openai = new OpenAI();
        const response = await refundOnFailure(reserved, () =>
            openai.chat.completions.create({
                model: CHAT_MODEL,
                reasoning_effort: "low",
                messages: [instructionMessage, ...messages.data],
            }),
        );

        return NextResponse.json({
            role: "assistant",
            content: response.choices[0]?.message.content ?? "",
        });
    } catch (error) {
        logError("[CODE_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
