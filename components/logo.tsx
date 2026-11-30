import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
    href?: string;
    className?: string;
    /** Hide the "Infini" wordmark and show only the mark. */
    markOnly?: boolean;
    onClick?: () => void;
}

export const Logo = ({ href = "/", className, markOnly = false, onClick }: LogoProps) => {
    return (
        <Link
            href={href}
            onClick={onClick}
            aria-label={markOnly ? "Infini home" : undefined}
            className={cn(
                "inline-flex items-center gap-2.5 rounded-lg outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                className,
            )}
        >
            <span className="relative size-8 shrink-0">
                <Image src="/logo1.png" alt="" fill sizes="32px" />
            </span>
            {!markOnly && (
                <span className="text-lg font-semibold tracking-tight text-foreground">Infini</span>
            )}
        </Link>
    );
};
