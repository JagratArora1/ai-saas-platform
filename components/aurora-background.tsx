import { cn } from "@/lib/utils";

interface AuroraBackgroundProps {
    className?: string;
}

// Decorative backdrop: a faint grid and slow-moving brand-coloured glows.
// The glows only move when the visitor hasn't asked for reduced motion.
export const AuroraBackground = ({ className }: AuroraBackgroundProps) => {
    return (
        <div aria-hidden className={cn("pointer-events-none absolute inset-0 -z-10 overflow-hidden", className)}>
            <div className="absolute inset-0 bg-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black_30%,transparent_100%)]" />
            <div
                className="absolute -top-48 left-1/2 h-[32rem] w-[56rem] max-w-[160vw] -translate-x-1/2 rounded-full blur-3xl motion-safe:animate-aurora"
                style={{
                    opacity: "var(--aurora-opacity)",
                    background:
                        "radial-gradient(closest-side, var(--brand-1), transparent), radial-gradient(closest-side at 70% 60%, var(--brand-2), transparent)",
                }}
            />
            <div
                className="absolute -top-24 right-[-10%] h-[22rem] w-[30rem] max-w-[90vw] rounded-full blur-3xl motion-safe:animate-aurora"
                style={{
                    opacity: "calc(var(--aurora-opacity) * 0.8)",
                    animationDelay: "-7s",
                    animationDirection: "alternate-reverse",
                    background: "radial-gradient(closest-side, var(--brand-3), transparent)",
                }}
            />
            <div
                className="absolute top-40 left-[-12%] h-[20rem] w-[28rem] max-w-[90vw] rounded-full blur-3xl motion-safe:animate-aurora"
                style={{
                    opacity: "calc(var(--aurora-opacity) * 0.6)",
                    animationDelay: "-12s",
                    background: "radial-gradient(closest-side, var(--tool-code), transparent)",
                }}
            />
        </div>
    );
};
