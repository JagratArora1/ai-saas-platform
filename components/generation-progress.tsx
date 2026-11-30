"use client";

import { useEffect, useState, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";
import type { ToolAccent } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface GenerationProgressProps {
    label: string;
    /** What to expect, e.g. how long a generation usually takes. */
    hint?: string;
    accent?: ToolAccent;
    /** A placeholder for the result, e.g. skeleton tiles. */
    children?: ReactNode;
}

const formatElapsed = (seconds: number) =>
    `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Shown while a generation runs. Long jobs (video, music) can take a minute
// or more, so it shows the elapsed time rather than a made-up percentage.
export const GenerationProgress = ({ label, hint, accent, children }: GenerationProgressProps) => {
    const [seconds, setSeconds] = useState(0);
    useEffect(() => {
        const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
        return () => window.clearInterval(id);
    }, []);

    return (
        <div className="space-y-4">
            <div role="status" className="rounded-2xl border bg-card/70 p-4 shadow-soft sm:p-5">
                <div className="flex items-center gap-3">
                    <LoaderCircle
                        aria-hidden
                        className={cn("size-5 shrink-0 animate-spin", accent ? accent.text : "text-brand-ink")}
                    />
                    <p className="text-sm font-medium">{label}</p>
                    <span aria-hidden className="ml-auto font-mono text-xs tabular-nums text-muted-foreground">
                        {formatElapsed(seconds)}
                    </span>
                </div>
                <div aria-hidden className="mt-3 h-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full w-1/3 rounded-full bg-gradient-brand motion-safe:animate-shimmer" />
                </div>
                {hint && <p className="mt-3 text-xs text-muted-foreground">{hint}</p>}
            </div>
            {children}
        </div>
    );
};
