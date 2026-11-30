"use client";
import { MAX_FREE_COUNTS } from "@/constants";
import { Progress } from "./ui/progress";
import { Button } from "./ui/button";
import { Sparkles, Zap } from "lucide-react";
import { useProModal } from "@/hooks/use-pro-modal";
import { useIsClient } from "@/hooks/use-is-client";
import { cn } from "@/lib/utils";

interface FreeCounterProps{
    apiLimitCount: number;
    isPro: boolean;
    /** Called before the upgrade dialog opens, e.g. to close the mobile drawer. */
    onUpgrade?: () => void;
}

// The plan and usage card at the bottom of the sidebar.
export const FreeCounter = ({
    apiLimitCount=0,
    isPro = false,
    onUpgrade,
}: FreeCounterProps ) => {
    const proModal = useProModal();
    const isClient = useIsClient();
    if(!isClient){
        // Same height as the card, so the sidebar doesn't jump after hydration.
        return <div aria-hidden className={isPro ? "h-[4.5rem]" : "h-[10.25rem]"} />;
    }
    if(isPro){
        return (
            <div className="flex items-center gap-3 rounded-xl border border-sidebar-border bg-card/60 p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-brand shadow-glow">
                    <Sparkles aria-hidden className="size-4 text-white" />
                </span>
                <div className="min-w-0">
                    <p className="text-sm font-semibold">Infini Pro</p>
                    <p className="text-xs text-muted-foreground">Unlimited generations</p>
                </div>
            </div>
        );
    }
    const used = Math.min(apiLimitCount, MAX_FREE_COUNTS);
    const remaining = MAX_FREE_COUNTS - used;
    const percent = (used / MAX_FREE_COUNTS) * 100;
    return(
        <div className="space-y-3 rounded-xl border border-sidebar-border bg-card/60 p-4">
            <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-semibold">Free plan</p>
                <p className="text-xs tabular-nums text-muted-foreground">
                    {used} / {MAX_FREE_COUNTS} used
                </p>
            </div>
            <Progress
                value={percent}
                aria-label="Free generations used"
                getValueLabel={() => `${used} of ${MAX_FREE_COUNTS} free generations used`}
                indicatorClassName={cn(remaining <= 2 ? "bg-warning" : "bg-gradient-brand")}
            />
            <p className="text-xs text-muted-foreground">
                {remaining === 0
                    ? "You've used all your free generations."
                    : `${remaining} free generation${remaining === 1 ? "" : "s"} left`}
            </p>
            <Button
                onClick={() => {
                    onUpgrade?.();
                    proModal.onOpen();
                }}
                className="w-full"
                variant="premium"
            >
                <Zap aria-hidden className="fill-white" />
                Upgrade to Pro
            </Button>
        </div>
    )
}
