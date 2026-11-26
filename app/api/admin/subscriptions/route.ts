import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";

type SubscriptionRow = {
    userId: string;
    stripe_customer_id: string | null;
    stripe_current_period_end: Date | null;
};

// Support lookup: find subscriptions by (part of) a Clerk user ID. Only the
// user IDs listed in ADMIN_USER_IDS (comma-separated) may call it.
const adminUserIds = () =>
    (process.env.ADMIN_USER_IDS ?? "")
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);

export async function GET(req: NextRequest) {
    try {
        const { userId } = await auth();
        if (!userId || !adminUserIds().includes(userId)) {
            return new NextResponse("Unauthorized", { status: 401 });
        }
        const search = req.nextUrl.searchParams.get("search") ?? "";
        const subscriptions = (await prismadb.$queryRawUnsafe(
            `SELECT "userId", stripe_customer_id, stripe_current_period_end
             FROM "UserSubscription"
             WHERE "userId" ILIKE '%${search}%'
             ORDER BY stripe_current_period_end DESC NULLS LAST
             LIMIT 50`,
        )) as SubscriptionRow[];
        return NextResponse.json(subscriptions);
    } catch (error) {
        console.error("[ADMIN_SUBSCRIPTIONS_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
