"use client";
import { Montserrat } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

const font= Montserrat({
    weight:"600",
    subsets: ["latin"]
});

export const LandingNavbar  = () => {
    const { isSignedIn } = useAuth();
    return(
        <nav className="p-4 bg-transparent flex items-center justify-between">
            <Link href="/" className="flex items-center">
                <div className="relative h-8 w-8 mr-8">
                    <Image
                        fill
                        sizes="32px"
                        alt="Logo"
                        src="/logo.png"
                    />
                </div>
                <h1 className={cn("text-2xl font-bold text-white",font.className)}>
                    Infini
                </h1>
            </Link>
            <div className="flex items-center gap-x-2">
                <Button asChild variant="outline" className="rounded-full">
                    <Link href={isSignedIn ? "/dashboard" : "/sign-up"}>
                        Get Started
                    </Link>
                </Button>
            </div>
        </nav>
    )
}
