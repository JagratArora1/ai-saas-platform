import { MAX_FREE_COUNTS, PRO_MONTHLY_PRICE_USD } from "@/constants";

// What each plan offers, as shown on the landing page, in the Pro modal and
// in Settings. The free limit comes from constants.ts, which the API uses.

export interface Plan {
    id: "free" | "pro";
    name: string;
    price: string;
    cadence: string;
    summary: string;
    features: string[];
}

export const FREE_PLAN: Plan = {
    id: "free",
    name: "Free",
    price: "$0",
    cadence: "to start",
    summary: `Try every tool with ${MAX_FREE_COUNTS} free generations.`,
    features: [
        `${MAX_FREE_COUNTS} free generations`,
        "All five AI tools",
        "No credit card required",
    ],
};

export const PRO_PLAN: Plan = {
    id: "pro",
    name: "Pro",
    price: `$${PRO_MONTHLY_PRICE_USD}`,
    cadence: "per month",
    summary: "Unlimited generations across every tool.",
    features: [
        "Unlimited generations",
        "All five AI tools",
        "Secure checkout with Stripe",
        "Manage your plan from Settings",
    ],
};
