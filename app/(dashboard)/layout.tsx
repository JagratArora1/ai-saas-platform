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
        <div className="h-full relative">
            <div className="hidden h-full md:flex md:w-72 md:flex-col md:fixed md:inset-y-0 bg-gray-900">
                <Sidebar isPro={isPro} apiLimitCount={apiLimitCount}/>
            </div>
            <main className="md:pl-72">
                <Navbar isPro={isPro} apiLimitCount={apiLimitCount} />
                {children}
            </main>
        </div>
     );
}

export default DashboardLayout;
