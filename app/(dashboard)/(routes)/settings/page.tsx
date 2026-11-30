import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import { CreditCard, Infinity as InfinityIcon, Settings } from "lucide-react";
import { PageHeader } from "@/components/page-header"
import { PlanComparison } from "@/components/plan-comparison";
import { SubscriptionButton } from "@/components/subscription-button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MAX_FREE_COUNTS } from "@/constants";
import { getApiLimitCount } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription"

export const metadata: Metadata = {
    title: "Settings",
};

const SettingPage = async () => {
    await auth.protect();
    const [isPro, apiLimitCount] = await Promise.all([
        checkSubscription(),
        getApiLimitCount(),
    ]);
    const used = Math.min(apiLimitCount, MAX_FREE_COUNTS);
    const remaining = MAX_FREE_COUNTS - used;

    return(
        <div className="mx-auto w-full max-w-5xl">
            <PageHeader
                title="Settings"
                description="Manage your plan and check your usage."
                icon={Settings}
            />
            <div className="grid gap-6 lg:grid-cols-3">
                <section
                    aria-labelledby="plan-heading"
                    className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6 lg:col-span-2"
                >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <h2 id="plan-heading" className="text-lg font-semibold tracking-tight">Your plan</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {isPro ? "You are currently on a pro plan." : "You are currently on a free plan."}
                            </p>
                        </div>
                        <Badge variant={isPro ? "premium" : "muted"} className="uppercase">
                            {isPro ? "Pro" : "Free"}
                        </Badge>
                    </div>
                    <div className="mt-5">
                        <PlanComparison currentPlan={isPro ? "pro" : "free"} />
                    </div>
                    <div className="mt-6 flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
                        <p className="flex items-start gap-2 text-xs text-muted-foreground">
                            <CreditCard aria-hidden className="mt-px size-4 shrink-0" />
                            {isPro
                                ? "Opens Stripe's billing portal, where you can update or change your subscription."
                                : "Payments are handled securely by Stripe."}
                        </p>
                        <SubscriptionButton isPro={isPro}/>
                    </div>
                </section>

                <section
                    aria-labelledby="usage-heading"
                    className="rounded-2xl border bg-card p-5 shadow-soft sm:p-6"
                >
                    <h2 id="usage-heading" className="text-lg font-semibold tracking-tight">Usage</h2>
                    {isPro ? (
                        <>
                            <p className="mt-1 text-sm text-muted-foreground">Generations</p>
                            <div className="mt-5 flex items-center gap-3">
                                <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-brand shadow-glow">
                                    <InfinityIcon aria-hidden className="size-5 text-white" />
                                </span>
                                <p className="text-2xl font-semibold tracking-tight">Unlimited</p>
                            </div>
                            <p className="mt-4 text-xs text-muted-foreground">
                                Pro has no generation limit on any tool.
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="mt-1 text-sm text-muted-foreground">Free generations used</p>
                            <p className="mt-5 text-3xl font-semibold tracking-tight tabular-nums">
                                {used}
                                <span className="text-base font-normal text-muted-foreground"> / {MAX_FREE_COUNTS}</span>
                            </p>
                            <Progress
                                className="mt-3"
                                value={(used / MAX_FREE_COUNTS) * 100}
                                aria-label="Free generations used"
                                aria-valuetext={`${used} of ${MAX_FREE_COUNTS} free generations used`}
                                indicatorClassName={remaining <= 2 ? "bg-warning" : "bg-gradient-brand"}
                            />
                            <p className="mt-3 text-xs text-muted-foreground">
                                {remaining === 0
                                    ? "You've used all your free generations. Upgrade to keep creating."
                                    : `${remaining} left. A generation that fails isn't counted.`}
                            </p>
                        </>
                    )}
                </section>
            </div>
        </div>
    )
}

export default SettingPage;
