import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";
import { stripe } from "@/lib/stripe";
import { absoluteUrl } from "@/lib/utils";
import { logError } from "@/lib/log-error";
import { chooseBillingAction } from "@/lib/billing";

const settingsUrl = absoluteUrl("/settings");

export async function GET() {
    try {
        const { userId } = await auth();
        const user = await currentUser();
        if (!userId || !user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }
        const userSubscription = await prismadb.userSubscription.findUnique({
            where: {
                userId
            }
        });

        const action = chooseBillingAction(
            userSubscription,
            user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress,
            Date.now(),
        );
        if (action.type === "portal") {
            const stripeSession = await stripe.billingPortal.sessions.create({
                customer: action.customer,
                return_url: settingsUrl,
            });
            return NextResponse.json({ url: stripeSession.url });
        }
        // Payment methods come from the Stripe Dashboard settings (stripe@23
        // removed the `payment_method_types` parameter).
        const stripeSession = await stripe.checkout.sessions.create({
            success_url: settingsUrl,
            cancel_url: settingsUrl,
            mode: "subscription",
            billing_address_collection: "auto",
            ...action.checkoutCustomer,
            line_items: [
                {
                    price_data: {
                        currency: "USD",
                        product_data: {
                            name: "Infini Pro",
                            description: "Unlimited AI Generations",
                        },
                        unit_amount: 2000,
                        recurring: {
                            interval: "month"
                        }
                    },
                    quantity: 1,
                }
            ],
            metadata: {
                userId,
            },
        });
        return NextResponse.json({ url: stripeSession.url });
    } catch (error) {
        logError("[STRIPE_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
