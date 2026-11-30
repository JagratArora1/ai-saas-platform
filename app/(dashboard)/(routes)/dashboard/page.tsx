import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { tools } from "@/lib/tools";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
    title: "Dashboard",
};

// Card widths on large screens: three across, then two wider ones.
const layout = [
    "lg:col-span-2",
    "lg:col-span-2",
    "lg:col-span-2",
    "lg:col-span-3",
    "sm:col-span-2 lg:col-span-3",
];

const DashboardPage = () =>{
    return(
        <div className="mx-auto w-full max-w-6xl">
            <section className="relative mb-8 overflow-hidden rounded-3xl border bg-card/60 px-6 py-8 shadow-soft sm:px-10 sm:py-12">
                <div
                    aria-hidden
                    className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-brand-2/25 blur-3xl"
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-brand-1/20 blur-3xl"
                />
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
                <div className="relative">
                    <p className="text-sm font-medium text-brand-ink">Your AI studio</p>
                    <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                        What will you <span className="text-gradient-brand">create</span> today?
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm text-muted-foreground text-pretty sm:text-base">
                        Five AI tools in one place. Pick one to start. Results aren&apos;t saved, so
                        download or copy anything you want to keep.
                    </p>
                </div>
            </section>

            <h2 className="sr-only">Tools</h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {tools.map((tool, index) => (
                    <li key={tool.href} className={layout[index]}>
                        <Link
                            href={tool.href}
                            className={cn(
                                "group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-5 shadow-soft transition-[border-color,box-shadow,transform] duration-200 outline-hidden hover:-translate-y-0.5 hover:shadow-elevated focus-visible:ring-2 focus-visible:ring-ring sm:p-6",
                                tool.accent.border,
                            )}
                        >
                            <div
                                aria-hidden
                                className={cn(
                                    "pointer-events-none absolute -right-14 -top-14 size-40 rounded-full opacity-50 blur-3xl transition-opacity duration-300 group-hover:opacity-100",
                                    tool.accent.glow,
                                )}
                            />
                            <div className="relative flex items-start justify-between">
                                <span
                                    className={cn(
                                        "flex size-12 items-center justify-center rounded-xl border",
                                        tool.accent.soft,
                                    )}
                                >
                                    <tool.icon aria-hidden className={cn("size-6", tool.accent.text)} />
                                </span>
                                <ArrowUpRight
                                    aria-hidden
                                    className="size-5 text-muted-foreground transition-[color,transform] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                                />
                            </div>
                            <h3 className="relative mt-5 text-base font-semibold">{tool.label}</h3>
                            <p className="relative mt-1 text-sm text-muted-foreground">{tool.tagline}</p>
                            <p className="relative mt-auto pt-4 text-xs text-muted-foreground">{tool.poweredBy}</p>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default DashboardPage;
