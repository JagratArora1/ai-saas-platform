import * as z from "zod";

export const formSchema = z.object({
    prompt: z.string().min(1, {
        error: "Prompt is required",
    }),
    amount: z.string().min(1),
    resolution: z.string().min(1)
});

export const amountOptions = [
    {
        value:"1",
        label:"1 image",
    },
    {
        value:"2",
        label:"2 images",
    },
    {
        value:"3",
        label:"3 images",
    },
    {
        value:"4",
        label:"4 images",
    },
    {
        value:"5",
        label:"5 images",
    }
];

// The GPT Image models support square, landscape and portrait sizes only.
export const resolutionOptions = [
    {
        value:"1024x1024",
        label:"Square · 1024×1024",
    },
    {
        value:"1536x1024",
        label:"Landscape · 1536×1024",
    },
    {
        value:"1024x1536",
        label:"Portrait · 1024×1536",
    }
];
