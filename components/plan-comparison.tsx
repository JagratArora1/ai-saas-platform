import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { FREE_PLAN, PRO_PLAN, type Plan } from "@/lib/plans";
import { cn } from "@/lib/utils";

interface PlanCardProps {
    plan: Plan;
    current: boolean;
}

const PlanCard = ({ plan, current }: PlanCardProps) => {
    const highlighted = plan.id === "pro";
    return (
        <div
            className={cn(
                "relative flex flex-col rounded-xl border p-4",
                // A gradient border for Pro: the card colour fills the padding box.
                highlighted &&
                    "border-transparent [background:linear-gradient(var(--card),var(--card))_padding-box,var(--brand-gradient)_border-box]",
            )}
        >
            <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">{plan.name}</p>
                {current && <Badge variant="muted">Current plan</Badge>}
            </div>
            <p className="mt-2">
                <span className="text-2xl font-semibold tracking-tight">{plan.price}</span>{" "}
                <span className="text-sm text-muted-foreground">{plan.cadence}</span>
            </p>
            <ul className="mt-3 space-y-1.5 text-sm">
                {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2">
                        <Check
                            aria-hidden
                            className={cn("mt-0.5 size-4 shrink-0", highlighted ? "text-brand-ink" : "text-muted-foreground")}
                        />
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
};

interface PlanComparisonProps {
    currentPlan?: Plan["id"];
}

// Free and Pro side by side, for Settings and the upgrade dialog.
export const PlanComparison = ({ currentPlan }: PlanComparisonProps) => {
    return (
        <div className="grid gap-3 sm:grid-cols-2">
            {[FREE_PLAN, PRO_PLAN].map((plan) => (
                <PlanCard key={plan.id} plan={plan} current={plan.id === currentPlan} />
            ))}
        </div>
    );
};
