"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
    { href: "#tools", label: "Tools" },
    { href: "#how-it-works", label: "How it works" },
    { href: "#pricing", label: "Pricing" },
    { href: "#faq", label: "FAQ" },
];

export const LandingNavbar = () => {
    const { isSignedIn } = useAuth();
    return (
        <header className="sticky top-0 z-40 border-b border-border/50 bg-background/70 backdrop-blur-xl">
            <nav aria-label="Main" className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
                <Logo />
                <ul className="ml-8 hidden items-center gap-1 md:flex">
                    {links.map((link) => (
                        <li key={link.href}>
                            <a
                                href={link.href}
                                className="rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
                            >
                                {link.label}
                            </a>
                        </li>
                    ))}
                </ul>
                <div className="ml-auto flex items-center gap-1 sm:gap-2">
                    <ThemeToggle />
                    {!isSignedIn && (
                        <Button asChild variant="ghost" className="hidden sm:inline-flex">
                            <Link href="/sign-in">Sign in</Link>
                        </Button>
                    )}
                    <Button asChild variant="premium" size="sm" className="rounded-full px-4">
                        <Link href={isSignedIn ? "/dashboard" : "/sign-up"}>
                            {isSignedIn ? "Dashboard" : "Get started"}
                        </Link>
                    </Button>
                </div>
            </nav>
        </header>
    );
};
