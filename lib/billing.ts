// Pure billing decisions, kept free of Prisma, Clerk and Stripe so that
// `npm test` can run them directly.

export const DAY_IN_MS = 86_400_000;

// The fields of a UserSubscription row that the decisions below read.
export type SubscriptionRecord = {
    stripeCustomerId: string | null;
    stripePriceId: string | null;
    stripeCurrentPeriodEnd: Date | null;
};

// "Pro" means a recorded price and a paid period that ended less than a day
// ago. The extra day leaves time for the renewal invoice's webhook.
export const isSubscriptionActive = (
    subscription: Pick<SubscriptionRecord, "stripePriceId" | "stripeCurrentPeriodEnd"> | null,
    now: number,
): boolean =>
    !!subscription?.stripePriceId &&
    subscription.stripeCurrentPeriodEnd !== null &&
    subscription.stripeCurrentPeriodEnd.getTime() + DAY_IN_MS > now;

// Stripe rejects `customer` and `customer_email` together, so this is one or
// the other.
export type CheckoutCustomer = { customer: string } | { customer_email: string | undefined };

export type BillingAction =
    | { type: "portal"; customer: string }
    | { type: "checkout"; checkoutCustomer: CheckoutCustomer };

// What the Upgrade and Manage Subscription buttons open. Only an active plan
// goes to the billing portal: for a customer without one, the portal has no
// plan to show and nothing to pay for. Everyone else gets Checkout, reusing
// their Stripe customer when one exists so Stripe doesn't create another.
export const chooseBillingAction = (
    subscription: SubscriptionRecord | null,
    email: string | undefined,
    now: number,
): BillingAction => {
    const customer = subscription?.stripeCustomerId;
    if (customer && isSubscriptionActive(subscription, now)) {
        return { type: "portal", customer };
    }
    return {
        type: "checkout",
        checkoutCustomer: customer ? { customer } : { customer_email: email },
    };
};
