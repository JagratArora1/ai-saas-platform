"use client";

import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

interface AuthCtaProps extends Pick<ButtonProps, "variant" | "size" | "className"> {
    signedOutLabel: string;
    signedInLabel: string;
    signedOutHref?: string;
    signedInHref?: string;
    arrow?: boolean;
}

// A call to action that sends signed-in visitors to the app and everyone
// else to sign up.
export const AuthCta = ({
    signedOutLabel,
    signedInLabel,
    signedOutHref = "/sign-up",
    signedInHref = "/dashboard",
    arrow = true,
    ...buttonProps
}: AuthCtaProps) => {
    const { isSignedIn } = useAuth();
    return (
        <Button asChild {...buttonProps}>
            <Link href={isSignedIn ? signedInHref : signedOutHref}>
                {isSignedIn ? signedInLabel : signedOutLabel}
                {arrow && <ArrowRight aria-hidden />}
            </Link>
        </Button>
    );
};
