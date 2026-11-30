import { auth } from "@clerk/nextjs/server";
import Navbar from "@/components/navbar";
import Sidebar from "@/components/sidebar";
import { getApiLimitCount } from "@/lib/api-limit";
import { checkSubscription } from "@/lib/subscription";

const DashboardLayout = async ({
    children
}:  {
    children: React.ReactNode;
}) => {
    // Signed-out visitors are sent to the sign-in page.
    await auth.protect();
    const [apiLimitCount, isPro] = await Promise.all([
        getApiLimitCount(),
        checkSubscription(),
    ]);
    return (
        <div className="relative isolate min-h-full">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:shadow-elevated focus:ring-2 focus:ring-ring"
            >
                Skip to content
            </a>
            {/* Soft brand glow behind the top of every dashboard page. */}
            <div
                aria-hidden
                className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[28rem] bg-[radial-gradient(60%_100%_at_50%_0%,color-mix(in_oklab,var(--primary)_12%,transparent),transparent)]"
            />
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-sidebar-border md:block">
                <Sidebar isPro={isPro} apiLimitCount={apiLimitCount}/>
            </aside>
            <div className="flex min-h-full flex-col md:pl-72">
                <Navbar isPro={isPro} apiLimitCount={apiLimitCount} />
                <main id="main-content" tabIndex={-1} className="flex-1 px-4 pb-16 pt-6 outline-hidden sm:px-6 lg:px-10 lg:pt-8">
                    {children}
                </main>
            </div>
        </div>
     );
}

export default DashboardLayout;
