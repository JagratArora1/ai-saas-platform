import Stripe from "stripe";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { stripe } from "@/lib/stripe";

// Since Stripe API 2025-03-31 the billing period lives on each subscription item.
const periodEnd = (subscription: Stripe.Subscription) =>
    new Date(subscription.items.data[0].current_period_end * 1000);

// The invoice's subscription moved to `parent.subscription_details`. Events
// can still arrive in the older shape if the webhook endpoint is pinned to an
// earlier API version, so check both.
const invoiceSubscriptionId = (invoice: Stripe.Invoice) => {
    const subscription =
        invoice.parent?.subscription_details?.subscription ??
        (invoice as unknown as { subscription?: string | Stripe.Subscription | null }).subscription;
    if (!subscription) {
        return null;
    }
    return typeof subscription === "string" ? subscription : subscription.id;
};

// Names the failure for the logs without its message, which can quote the
// signature header or details of the payload.
const errorName = (error: unknown) => {
    if (error instanceof Stripe.errors.StripeError) {
        return error.type;
    }
    return error instanceof Error ? error.name : "Non-Error value thrown";
};

export async function POST(req: Request) {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!webhookSecret) {
        console.error("[STRIPE_WEBHOOK] STRIPE_WEBHOOK_SECRET is not set");
        return new NextResponse("Webhook not configured", { status: 500 });
    }
    const signature = (await headers()).get("Stripe-Signature");
    if (!signature) {
        return new NextResponse("Missing Stripe-Signature header", { status: 400 });
    }
    const body = await req.text();
    let event: Stripe.Event;
    try {
        event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } catch (error) {
        // The caller learns only that the event was rejected.
        console.warn("[STRIPE_WEBHOOK] Rejected an event:", errorName(error));
        return new NextResponse("Invalid webhook", { status: 400 });
    }

    if (event.type === "checkout.session.completed") {
        const session = event.data.object;
        if (!session.metadata?.userId) {
            return new NextResponse("User Id is required", { status: 400 });
        }
        const subscription = await stripe.subscriptions.retrieve(session.subscription as string);
        const data = {
            stripeSubscriptionId: subscription.id,
            stripeCustomerId: subscription.customer as string,
            stripePriceId: subscription.items.data[0].price.id,
            stripeCurrentPeriodEnd: periodEnd(subscription),
        };
        await prismadb.userSubscription.upsert({
            where: { userId: session.metadata.userId },
            create: { userId: session.metadata.userId, ...data },
            update: data,
        });
    }

    if (event.type === "invoice.payment_succeeded") {
        const subscriptionId = invoiceSubscriptionId(event.data.object);
        if (subscriptionId) {
            const subscription = await stripe.subscriptions.retrieve(subscriptionId);
            // updateMany: the first invoice can arrive before checkout.session.completed.
            await prismadb.userSubscription.updateMany({
                where: {
                    stripeSubscriptionId: subscription.id,
                },
                data: {
                    stripePriceId: subscription.items.data[0].price.id,
                    stripeCurrentPeriodEnd: periodEnd(subscription),
                },
            });
        }
    }
    return new NextResponse(null, { status: 200 });
}
