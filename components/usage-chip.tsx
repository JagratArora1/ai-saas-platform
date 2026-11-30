"use client";

import { Sparkles, Zap } from "lucide-react";
import { MAX_FREE_COUNTS } from "@/constants";
import { useProModal } from "@/hooks/use-pro-modal";
import { cn } from "@/lib/utils";

interface UsageChipProps {
    apiLimitCount: number;
    isPro: boolean;
    className?: string;
}

// Compact plan status for the top bar on small screens, where the sidebar's
// usage card is tucked away in the drawer.
export const UsageChip = ({ apiLimitCount, isPro, className }: UsageChipProps) => {
    const proModal = useProModal();
    if (isPro) {
        return (
            <span
                className={cn(
                    "inline-flex items-center gap-1.5 rounded-full bg-gradient-brand px-2.5 py-1 text-xs font-semibold text-white",
                    className,
                )}
            >
                <Sparkles aria-hidden className="size-3.5" />
                Pro
            </span>
        );
    }
    const remaining = Math.max(0, MAX_FREE_COUNTS - apiLimitCount);
    return (
        <button
            type="button"
            onClick={proModal.onOpen}
            className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-full border bg-card/60 px-3 text-xs font-medium transition-colors hover:bg-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
                className,
            )}
        >
            <Zap aria-hidden className="size-3.5 text-brand-ink" />
            <span className="tabular-nums">
                {remaining}
                <span className="hidden min-[400px]:inline"> free</span> left
            </span>
            <span className="sr-only"> (free generations). Upgrade to Pro</span>
        </button>
    );
};
