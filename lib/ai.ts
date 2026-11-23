import * as z from "zod";

// gpt-4o-mini shuts down on 2027-01-14; gpt-6-luna is OpenAI's listed replacement.
export const CHAT_MODEL = "gpt-6-luna";
// dall-e-2 and dall-e-3 were shut down on 2026-05-12.
export const IMAGE_MODEL = "gpt-image-2.6-flare";
export const MUSIC_MODEL =
    "riffusion/riffusion:8cf61ea6c56afd61d8f5b9ffd14d7c216c0a93844ce2d82ac1c9ecc9c7f24e05";
export const VIDEO_MODEL =
    "anotherjesse/zeroscope-v2-xl:9f747673945c62801b13b84701c783929c0ee784e4748ec062204894dda1a351";

export const IMAGE_SIZES = ["1024x1024", "1536x1024", "1024x1536"] as const;
export const MAX_IMAGES = 5;

// Only plain user/assistant text turns are accepted from the browser, so a
// client cannot inject its own system prompt.
export const chatMessagesSchema = z
    .array(
        z.object({
            role: z.enum(["user", "assistant"]),
            content: z.string().min(1).max(20_000),
        }),
    )
    .min(1)
    .max(50);

export type ChatMessage = z.infer<typeof chatMessagesSchema>[number];

export const imageRequestSchema = z.object({
    prompt: z.string().trim().min(1).max(4_000),
    amount: z.coerce.number().int().min(1).max(MAX_IMAGES).default(1),
    resolution: z.enum(IMAGE_SIZES).default("1024x1024"),
});

export const promptSchema = z.object({
    prompt: z.string().trim().min(1).max(1_000),
});
