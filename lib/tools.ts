import { Code, ImageIcon, MessageSquare, Music, Video, type LucideIcon } from "lucide-react";
import { IMAGE_SIZES, MAX_IMAGES, MUSIC_SECONDS } from "@/lib/ai";

// One place for how each AI tool looks: name, copy, icon and accent colour.
// The sidebar, the dashboard cards, the tool headers, the Pro modal and the
// landing page all read from here, so a tool looks the same everywhere.
// Class names are written out in full so Tailwind can find them.

export type ToolId = "conversation" | "code" | "image" | "video" | "music";

export interface ToolAccent {
    /** Icon and accent text colour. */
    text: string;
    /** Tinted tile behind the icon. */
    soft: string;
    /** Solid fill, e.g. the sidebar's active indicator. */
    solid: string;
    /** Blurred glow behind cards and empty states. */
    glow: string;
    /** Border tint on hover and keyboard focus. */
    border: string;
    /** Focus ring around the prompt composer. */
    ring: string;
}

export interface Tool {
    id: ToolId;
    label: string;
    href: string;
    icon: LucideIcon;
    /** One line for cards and the sidebar. */
    tagline: string;
    /** The tool page's subtitle. */
    description: string;
    /** Which model or service does the work. */
    poweredBy: string;
    accent: ToolAccent;
}

export const tools: readonly Tool[] = [
    {
        id: "conversation",
        label: "Conversation",
        href: "/conversation",
        icon: MessageSquare,
        tagline: "Ask questions, brainstorm and get clear, formatted answers.",
        description: "Chat with an advanced AI model. Ask anything and keep the conversation going.",
        poweredBy: "Powered by OpenAI",
        accent: {
            text: "text-tool-chat",
            soft: "bg-tool-chat/10",
            solid: "bg-tool-chat",
            glow: "bg-tool-chat/25",
            border: "hover:border-tool-chat/40 focus-visible:border-tool-chat/60",
            ring: "focus-within:border-tool-chat/60 focus-within:ring-tool-chat/20",
        },
    },
    {
        id: "code",
        label: "Code Generation",
        href: "/code",
        icon: Code,
        tagline: "Describe what you need and get commented code to copy.",
        description: "Generate code from a plain-language description, with comments that explain it.",
        poweredBy: "Powered by OpenAI",
        accent: {
            text: "text-tool-code",
            soft: "bg-tool-code/10",
            solid: "bg-tool-code",
            glow: "bg-tool-code/25",
            border: "hover:border-tool-code/40 focus-visible:border-tool-code/60",
            ring: "focus-within:border-tool-code/60 focus-within:ring-tool-code/20",
        },
    },
    {
        id: "image",
        label: "Image Generation",
        href: "/image",
        icon: ImageIcon,
        tagline: `Turn a prompt into up to ${MAX_IMAGES} images in ${IMAGE_SIZES.length} sizes.`,
        description: "Turn your prompt into images. Pick how many and which shape.",
        poweredBy: "Powered by OpenAI GPT Image",
        accent: {
            text: "text-tool-image",
            soft: "bg-tool-image/10",
            solid: "bg-tool-image",
            glow: "bg-tool-image/25",
            border: "hover:border-tool-image/40 focus-visible:border-tool-image/60",
            ring: "focus-within:border-tool-image/60 focus-within:ring-tool-image/20",
        },
    },
    {
        id: "video",
        label: "Video Generation",
        href: "/video",
        icon: Video,
        tagline: "Turn a prompt into a short video clip.",
        description: "Turn your prompt into a short video clip.",
        poweredBy: "zeroscope v2 on Hugging Face",
        accent: {
            text: "text-tool-video",
            soft: "bg-tool-video/10",
            solid: "bg-tool-video",
            glow: "bg-tool-video/25",
            border: "hover:border-tool-video/40 focus-visible:border-tool-video/60",
            ring: "focus-within:border-tool-video/60 focus-within:ring-tool-video/20",
        },
    },
    {
        id: "music",
        label: "Music Generation",
        href: "/music",
        icon: Music,
        tagline: `Describe a sound and get a ${MUSIC_SECONDS}-second music clip.`,
        description: `Turn your prompt into a ${MUSIC_SECONDS}-second piece of music.`,
        poweredBy: "Stable Audio 3 by Stability AI",
        accent: {
            text: "text-tool-music",
            soft: "bg-tool-music/10",
            solid: "bg-tool-music",
            glow: "bg-tool-music/25",
            border: "hover:border-tool-music/40 focus-visible:border-tool-music/60",
            ring: "focus-within:border-tool-music/60 focus-within:ring-tool-music/20",
        },
    },
];

export const getTool = (id: ToolId): Tool => {
    const tool = tools.find((candidate) => candidate.id === id);
    if (!tool) {
        throw new Error(`Unknown tool: ${id}`);
    }
    return tool;
};
