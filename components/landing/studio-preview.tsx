import { ArrowUp } from "lucide-react";
import { tools } from "@/lib/tools";
import { cn } from "@/lib/utils";

// Abstract colour fields standing in for generated images. They are
// deliberately not pictures: this is an illustration of the interface,
// not a sample of real output.
const tiles = [
    "radial-gradient(circle at 30% 25%, var(--brand-3), transparent 55%), linear-gradient(160deg, var(--brand-1), var(--brand-2))",
    "radial-gradient(circle at 70% 30%, var(--tool-video), transparent 55%), linear-gradient(200deg, var(--brand-2), var(--brand-1))",
    "radial-gradient(circle at 40% 70%, var(--tool-code), transparent 60%), linear-gradient(140deg, var(--brand-1), var(--tool-music))",
    "radial-gradient(circle at 60% 40%, var(--tool-image), transparent 55%), linear-gradient(120deg, var(--brand-1), var(--brand-3))",
];

// A static, decorative picture of the studio for the landing hero.
export const StudioPreview = () => {
    return (
        <div className="relative mx-auto mt-16 max-w-5xl sm:mt-20">
            <div
                aria-hidden
                className="absolute -inset-x-6 -bottom-10 top-16 -z-10 rounded-[2rem] bg-gradient-brand opacity-25 blur-3xl"
            />
            <div
                role="img"
                aria-label="Illustration of the Infini studio: a sidebar with the five AI tools next to a prompt box and a grid of results."
                className="overflow-hidden rounded-2xl border bg-card/80 text-left shadow-elevated backdrop-blur-xl"
            >
                <div aria-hidden className="flex items-center gap-2 border-b px-4 py-3">
                    <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                    <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                    <span className="size-2.5 rounded-full bg-muted-foreground/30" />
                    <span className="mx-auto rounded-md bg-muted px-3 py-0.5 text-[0.6875rem] text-muted-foreground">
                        Infini · Image Generation
                    </span>
                    <span className="w-12" />
                </div>
                <div aria-hidden className="grid md:grid-cols-[13rem_1fr]">
                    <div className="hidden space-y-1 border-r p-3 md:block">
                        {tools.map((tool) => (
                            <div
                                key={tool.id}
                                className={cn(
                                    "flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-xs font-medium",
                                    tool.id === "image" ? "bg-accent text-foreground" : "text-muted-foreground",
                                )}
                            >
                                <span className={cn("flex size-6 items-center justify-center rounded-md", tool.accent.soft)}>
                                    <tool.icon className={cn("size-3.5", tool.accent.text)} />
                                </span>
                                {tool.label}
                            </div>
                        ))}
                    </div>
                    <div className="p-4 sm:p-6">
                        <div className="rounded-xl border bg-background/60 p-3 sm:p-4">
                            <p className="text-sm">
                                A cosy wooden cabin in a snowy forest at dusk, warm window light
                                <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 bg-foreground motion-safe:animate-pulse" />
                            </p>
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                                <span className="rounded-md border px-2 py-1 text-[0.6875rem] text-muted-foreground">
                                    4 images
                                </span>
                                <span className="rounded-md border px-2 py-1 text-[0.6875rem] text-muted-foreground">
                                    Square · 1024×1024
                                </span>
                                <span className="ml-auto inline-flex items-center gap-1 rounded-md bg-gradient-brand px-3 py-1.5 text-xs font-medium text-white">
                                    Generate
                                    <ArrowUp className="size-3" />
                                </span>
                            </div>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {tiles.map((background, index) => (
                                <div
                                    key={index}
                                    className="relative aspect-square overflow-hidden rounded-xl border"
                                    style={{ background }}
                                >
                                    <div className="absolute inset-0 bg-grid opacity-40" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
