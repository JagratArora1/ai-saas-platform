import { tools } from "@/lib/tools";
import { cn } from "@/lib/utils";
import { SectionHeading } from "./section-heading";

export const ToolsSection = () => {
    return (
        <section id="tools" aria-labelledby="tools-heading" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
            <SectionHeading
                id="tools-heading"
                eyebrow="The studio"
                title="Five AI tools, one place to create"
                description="Switch between writing, coding, images, video and music without changing apps."
            />
            <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {tools.map((tool, index) => (
                    <li
                        key={tool.id}
                        className={cn(
                            "group relative overflow-hidden rounded-2xl border bg-card/70 p-6 shadow-soft transition-colors",
                            tool.accent.border,
                            index < 3 ? "lg:col-span-2" : "lg:col-span-3",
                            index === tools.length - 1 && "sm:col-span-2 lg:col-span-3",
                        )}
                    >
                        <div
                            aria-hidden
                            className={cn(
                                "pointer-events-none absolute -right-16 -top-16 size-48 rounded-full opacity-40 blur-3xl transition-opacity duration-300 group-hover:opacity-80",
                                tool.accent.glow,
                            )}
                        />
                        <span
                            className={cn(
                                "relative flex size-12 items-center justify-center rounded-xl border",
                                tool.accent.soft,
                            )}
                        >
                            <tool.icon aria-hidden className={cn("size-6", tool.accent.text)} />
                        </span>
                        <h3 className="relative mt-5 text-lg font-semibold">{tool.label}</h3>
                        <p className="relative mt-1.5 text-sm text-muted-foreground">{tool.tagline}</p>
                        <p className={cn("relative mt-4 text-xs font-medium", tool.accent.text)}>{tool.poweredBy}</p>
                    </li>
                ))}
            </ul>
        </section>
    );
};
