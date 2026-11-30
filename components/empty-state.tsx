import type { LucideIcon } from "lucide-react";
import { Sparkles } from "lucide-react";
import type { ToolAccent } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
    icon: LucideIcon;
    accent?: ToolAccent;
    title: string;
    description: string;
    /** Example prompts; clicking one fills the prompt box. */
    examples?: readonly string[];
    onExampleSelect?: (example: string) => void;
}

export const EmptyState = ({
    icon: Icon,
    accent,
    title,
    description,
    examples,
    onExampleSelect,
}: EmptyStateProps) => {
    return (
        <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card/40 px-4 py-12 text-center sm:px-8 sm:py-16">
            <div className="relative mb-5">
                <div
                    aria-hidden
                    className={cn("absolute -inset-3 rounded-full blur-2xl", accent ? accent.glow : "bg-muted")}
                />
                <div
                    className={cn(
                        "relative flex size-14 items-center justify-center rounded-2xl border bg-card",
                    )}
                >
                    <div
                        className={cn(
                            "flex size-full items-center justify-center rounded-2xl",
                            accent ? accent.soft : "bg-muted/60",
                        )}
                    >
                        <Icon aria-hidden className={cn("size-7", accent ? accent.text : "text-foreground")} />
                    </div>
                </div>
            </div>
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground text-pretty">{description}</p>
            {examples && examples.length > 0 && onExampleSelect && (
                <div className="mt-8 w-full max-w-2xl">
                    <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Try an example
                    </p>
                    <ul className="grid gap-2 sm:grid-cols-2">
                        {examples.map((example) => (
                            <li key={example}>
                                <button
                                    type="button"
                                    onClick={() => onExampleSelect(example)}
                                    className={cn(
                                        "group flex h-full w-full items-start gap-2.5 rounded-xl border bg-background/60 px-4 py-3 text-left text-sm transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                                        accent?.border,
                                    )}
                                >
                                    <Sparkles
                                        aria-hidden
                                        className={cn(
                                            "mt-0.5 size-4 shrink-0",
                                            accent ? accent.text : "text-muted-foreground",
                                        )}
                                    />
                                    <span>{example}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};
