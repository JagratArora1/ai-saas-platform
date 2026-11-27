import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { chooseBillingAction, DAY_IN_MS, isSubscriptionActive, type SubscriptionRecord } from "./billing.ts";

const NOW = Date.UTC(2026, 10, 27, 12, 0, 0);
const HOUR_IN_MS = 3_600_000;
const EMAIL = "test-user@example.com";
const CUSTOMER = "cus_test123";

const record = (overrides: Partial<SubscriptionRecord>): SubscriptionRecord => ({
    stripeCustomerId: CUSTOMER,
    stripePriceId: "price_test123",
    stripeCurrentPeriodEnd: new Date(NOW + 20 * DAY_IN_MS),
    ...overrides,
});

describe("isSubscriptionActive", () => {
    it("is true during the paid period", () => {
        assert.equal(isSubscriptionActive(record({}), NOW), true);
    });

    it("stays true for one day after the period ends, then turns false", () => {
        const endedAt = (ms: number) => record({ stripeCurrentPeriodEnd: new Date(NOW - ms) });
        assert.equal(isSubscriptionActive(endedAt(DAY_IN_MS - 1), NOW), true);
        assert.equal(isSubscriptionActive(endedAt(DAY_IN_MS), NOW), false);
        assert.equal(isSubscriptionActive(endedAt(30 * DAY_IN_MS), NOW), false);
    });

    it("is false without a price, a period end or a record", () => {
        assert.equal(isSubscriptionActive(record({ stripePriceId: null }), NOW), false);
        assert.equal(isSubscriptionActive(record({ stripeCurrentPeriodEnd: null }), NOW), false);
        assert.equal(isSubscriptionActive(null, NOW), false);
    });
});

describe("chooseBillingAction", () => {
    it("opens the portal for an active plan", () => {
        assert.deepEqual(chooseBillingAction(record({}), EMAIL, NOW), {
            type: "portal",
            customer: CUSTOMER,
        });
    });

    it("opens the portal during the one-day grace period", () => {
        const subscription = record({ stripeCurrentPeriodEnd: new Date(NOW - 12 * HOUR_IN_MS) });
        assert.equal(chooseBillingAction(subscription, EMAIL, NOW).type, "portal");
    });

    it("sends a lapsed or cancelled plan to Checkout with the existing customer", () => {
        const subscription = record({ stripeCurrentPeriodEnd: new Date(NOW - 2 * DAY_IN_MS) });
        assert.deepEqual(chooseBillingAction(subscription, EMAIL, NOW), {
            type: "checkout",
            checkoutCustomer: { customer: CUSTOMER },
        });
    });

    it("sends a customer who never had a plan to Checkout with the existing customer", () => {
        const subscription = record({ stripePriceId: null, stripeCurrentPeriodEnd: null });
        assert.deepEqual(chooseBillingAction(subscription, EMAIL, NOW), {
            type: "checkout",
            checkoutCustomer: { customer: CUSTOMER },
        });
    });

    it("sends a user with no record to Checkout with their email", () => {
        assert.deepEqual(chooseBillingAction(null, EMAIL, NOW), {
            type: "checkout",
            checkoutCustomer: { customer_email: EMAIL },
        });
    });

    it("uses the email when the record has no Stripe customer, even if it looks active", () => {
        const subscription = record({ stripeCustomerId: null });
        assert.deepEqual(chooseBillingAction(subscription, EMAIL, NOW), {
            type: "checkout",
            checkoutCustomer: { customer_email: EMAIL },
        });
    });

    it("never sets both customer and customer_email, which Stripe rejects", () => {
        const cases = [
            record({}),
            record({ stripeCurrentPeriodEnd: new Date(NOW - 2 * DAY_IN_MS) }),
            record({ stripePriceId: null, stripeCurrentPeriodEnd: null }),
            record({ stripeCustomerId: null }),
            null,
        ];
        for (const subscription of cases) {
            const action = chooseBillingAction(subscription, EMAIL, NOW);
            if (action.type === "checkout") {
                assert.equal(Object.keys(action.checkoutCustomer).length, 1);
            }
        }
    });
});
