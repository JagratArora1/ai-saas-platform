import { Check } from "lucide-react";
import { FREE_PLAN, PRO_PLAN, type Plan } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { AuthCta } from "./auth-cta";
import { SectionHeading } from "./section-heading";

interface PricingCardProps {
    plan: Plan;
    highlighted?: boolean;
    cta: { signedOutLabel: string; signedInLabel: string; signedInHref: string };
}

const PricingCard = ({ plan, highlighted = false, cta }: PricingCardProps) => (
    <div
        className={cn(
            "relative flex flex-col rounded-3xl border bg-card p-6 shadow-soft sm:p-8",
            highlighted &&
                "border-transparent shadow-elevated [background:linear-gradient(var(--card),var(--card))_padding-box,var(--brand-gradient)_border-box]",
        )}
    >
        {highlighted && (
            <span className="absolute -top-3 left-6 rounded-full bg-gradient-brand px-3 py-1 text-xs font-semibold text-white sm:left-8">
                Unlimited
            </span>
        )}
        <h3 className="text-lg font-semibold">{plan.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{plan.summary}</p>
        <p className="mt-6 flex items-baseline gap-1.5">
            <span className="text-4xl font-semibold tracking-tight">{plan.price}</span>
            <span className="text-sm text-muted-foreground">{plan.cadence}</span>
        </p>
        <ul className="mt-6 space-y-3 text-sm">
            {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2.5">
                    <Check
                        aria-hidden
                        className={cn("mt-0.5 size-4 shrink-0", highlighted ? "text-brand-ink" : "text-muted-foreground")}
                    />
                    {feature}
                </li>
            ))}
        </ul>
        <div className="mt-auto pt-8">
            <AuthCta
                variant={highlighted ? "premium" : "outline"}
                size="lg"
                className="w-full rounded-full"
                signedOutLabel={cta.signedOutLabel}
                signedInLabel={cta.signedInLabel}
                signedInHref={cta.signedInHref}
            />
        </div>
    </div>
);

export const Pricing = () => {
    return (
        <section id="pricing" aria-labelledby="pricing-heading" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
            <SectionHeading
                id="pricing-heading"
                eyebrow="Pricing"
                title="Start free, upgrade when you need more"
                description="Every tool is included on both plans. Pro removes the generation limit."
            />
            <div className="mx-auto mt-14 grid max-w-4xl gap-6 md:grid-cols-2">
                <PricingCard
                    plan={FREE_PLAN}
                    cta={{ signedOutLabel: "Start for free", signedInLabel: "Open your dashboard", signedInHref: "/dashboard" }}
                />
                <PricingCard
                    plan={PRO_PLAN}
                    highlighted
                    cta={{ signedOutLabel: "Sign up to upgrade", signedInLabel: "Upgrade in Settings", signedInHref: "/settings" }}
                />
            </div>
        </section>
    );
};
