import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { ToolAccent } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
    title: string;
    description: string;
    icon: LucideIcon;
    /** The tool's accent; neutral when left out (e.g. Settings). */
    accent?: ToolAccent;
    /** Small line under the description, e.g. which model does the work. */
    meta?: ReactNode;
    /** Buttons on the right, e.g. "New chat". */
    actions?: ReactNode;
}

export const PageHeader = ({
    title,
    description,
    icon: Icon,
    accent,
    meta,
    actions,
}: PageHeaderProps) => {
    return (
        <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-4">
                <div className="relative shrink-0">
                    <div
                        aria-hidden
                        className={cn(
                            "absolute inset-0 rounded-2xl opacity-70 blur-xl",
                            accent ? accent.glow : "bg-muted",
                        )}
                    />
                    <div
                        className={cn(
                            "relative flex size-12 items-center justify-center rounded-2xl border bg-card sm:size-14",
                        )}
                    >
                        <div
                            className={cn(
                                "flex size-full items-center justify-center rounded-2xl",
                                accent ? accent.soft : "bg-muted/60",
                            )}
                        >
                            <Icon
                                aria-hidden
                                className={cn("size-6 sm:size-7", accent ? accent.text : "text-foreground")}
                            />
                        </div>
                    </div>
                </div>
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                        {title}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground sm:text-base">{description}</p>
                    {meta && <div className="mt-1.5 text-xs text-muted-foreground">{meta}</div>}
                </div>
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
    );
};
