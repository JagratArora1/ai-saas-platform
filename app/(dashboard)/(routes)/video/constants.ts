import * as z from "zod";

export const formSchema = z.object({
    prompt: z.string().min(1, {
        error: "Video prompt is required",
    }),
})