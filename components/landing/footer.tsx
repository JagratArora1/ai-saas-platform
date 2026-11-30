import Link from "next/link";
import { Logo } from "@/components/logo";

const productLinks = [
    { href: "#tools", label: "Tools" },
    { href: "#how-it-works", label: "How it works" },
    { href: "#pricing", label: "Pricing" },
    { href: "#faq", label: "FAQ" },
];

const accountLinks = [
    { href: "/sign-up", label: "Create an account" },
    { href: "/sign-in", label: "Sign in" },
    { href: "/dashboard", label: "Dashboard" },
];

export const LandingFooter = () => {
    return (
        <footer className="border-t">
            <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr]">
                <div>
                    <Logo />
                    <p className="mt-3 max-w-sm text-sm text-muted-foreground">
                        One studio for AI conversation, code, images, video and music.
                    </p>
                    <a
                        href="https://github.com/JagratArora1/ai-saas-platform"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-block rounded text-sm font-medium text-brand-ink underline-offset-4 hover:underline"
                    >
                        Source code on GitHub
                    </a>
                </div>
                <nav aria-labelledby="footer-product">
                    <h2 id="footer-product" className="text-sm font-semibold">Product</h2>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        {productLinks.map((link) => (
                            <li key={link.href}>
                                <a href={link.href} className="rounded transition-colors hover:text-foreground">
                                    {link.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
                <nav aria-labelledby="footer-account">
                    <h2 id="footer-account" className="text-sm font-semibold">Account</h2>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        {accountLinks.map((link) => (
                            <li key={link.href}>
                                <Link href={link.href} className="rounded transition-colors hover:text-foreground">
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
            <div className="border-t">
                <p className="mx-auto max-w-6xl px-4 py-6 text-xs leading-relaxed text-muted-foreground sm:px-6">
                    Chat, code and images by OpenAI. Video by zeroscope v2 (CC BY-NC 4.0, non-commercial).
                    Music by Stable Audio 3 (Stability AI Community License). Payments by Stripe.
                </p>
            </div>
        </footer>
    );
};
