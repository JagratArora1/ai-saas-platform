"use client"
import { useState } from "react";
import { Button } from "./ui/button";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";
import Sidebar from "./sidebar";
import { useIsClient } from "@/hooks/use-is-client";

interface MobileSidebarProps {
    apiLimitCount: number;
    isPro: boolean;
}

const MobileSidebar = ({
    apiLimitCount=0,
    isPro=false,
}:MobileSidebarProps) => {
    const [open, setOpen] = useState(false);
    const isClient = useIsClient();
    if(!isClient)
        // Keeps the navbar's layout stable until the drawer can render.
        return <div aria-hidden className="size-10 md:hidden" />;
    return(
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="-ml-2 md:hidden" aria-label="Open menu">
                    <Menu aria-hidden className="size-5!" />
                </Button>
            </SheetTrigger>
            <SheetContent
                side="left"
                className="w-72 max-w-[85vw] border-sidebar-border bg-sidebar p-0"
                aria-describedby={undefined}
            >
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                {/* Close the drawer when a link is followed. */}
                <Sidebar isPro={isPro} apiLimitCount={apiLimitCount} onNavigate={() => setOpen(false)} />
            </SheetContent>
        </Sheet>
    )
}

export default MobileSidebar;
