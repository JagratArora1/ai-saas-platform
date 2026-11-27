import * as z from "zod";

// gpt-4o-mini shuts down on 2027-01-14; gpt-6-luna is OpenAI's listed replacement.
export const CHAT_MODEL = "gpt-6-luna";
// dall-e-2 and dall-e-3 were shut down on 2026-05-12.
export const IMAGE_MODEL = "gpt-image-2.6-flare";

// Music and video come from free Hugging Face ZeroGPU Spaces, called through
// their Gradio API (lib/hf-space.ts). The music and video pages show each
// model's licence; check it again before switching models.
// Stable Audio 3 Small Music, under the Stability AI Community License.
export const MUSIC_SPACE = {
    host: "stabilityai-stable-audio-3.hf.space",
    endpoint: "infer",
    mediaType: "audio/wav",
} as const;
// 16-bit stereo WAV at 44.1 kHz is about 176 kB a second.
export const MUSIC_SECONDS = 10;
// zeroscope_v2_576w, under CC BY-NC 4.0 (non-commercial).
export const VIDEO_SPACE = {
    host: "hysts-zeroscope-v2.hf.space",
    endpoint: "run",
    mediaType: "video/mp4",
} as const;
// The Space writes 8 frames a second, so 24 frames is 3 seconds of 576x320 video, about 350 kB.
export const VIDEO_FRAMES = 24;
export const VIDEO_STEPS = 25;
// Below the routes' maxDuration of 120 s, leaving time for the auth and limit checks.
export const SPACE_TIMEOUT_MS = 100_000;
// Base64 grows a file by a third, and Vercel caps function responses at 4.5 MB.
export const MAX_MEDIA_BYTES = 3_000_000;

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
