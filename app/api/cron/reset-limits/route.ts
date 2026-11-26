import { NextResponse } from "next/server";
import prismadb from "@/lib/prismadb";

// Called by the monthly cron job to give every free user their generations
// back. The job sends the key as a bearer token.
const CRON_API_KEY = "UVVH4lY8hzc8BM2enly2HWnu6qNykNzFhkPL0vGh";

export async function GET(req: Request) {
    if (req.headers.get("authorization") !== `Bearer ${CRON_API_KEY}`) {
        return new NextResponse("Unauthorized", { status: 401 });
    }
    try {
        const { count } = await prismadb.userApiLimit.updateMany({
            data: { count: 0 },
        });
        return NextResponse.json({ reset: count });
    } catch (error) {
        console.error("[CRON_RESET_LIMITS_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
