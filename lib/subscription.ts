import { auth } from "@clerk/nextjs/server";
import { isSubscriptionActive } from "./billing";
import prismadb from "./prismadb";

export const checkSubscription = async () => {
    const { userId } = await auth();
    if(!userId){
        return false;
    }

    const userSubscription = await prismadb.userSubscription.findUnique({
        where: {
            userId: userId
        },
        select: {
            stripeSubscriptionId: true,
            stripeCurrentPeriodEnd: true,
            stripeCustomerId: true,
            stripePriceId: true,
        },
    });
    // app/api/stripe uses the same check to choose the portal or Checkout.
    return isSubscriptionActive(userSubscription, Date.now());
};