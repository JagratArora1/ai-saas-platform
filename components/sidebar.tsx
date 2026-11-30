"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Settings, type LucideIcon } from "lucide-react";
import { FreeCounter } from "./free-counter";
import { Logo } from "./logo";
import { tools, type ToolAccent } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface NavItemProps {
    href: string;
    label: string;
    icon: LucideIcon;
    accent?: ToolAccent;
    active: boolean;
    onNavigate?: () => void;
}

const NavItem = ({ href, label, icon: Icon, accent, active, onNavigate }: NavItemProps) => (
    <Link
        href={href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
            "group relative flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
            active
                ? "bg-sidebar-accent text-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
        )}
    >
        {active && (
            <span
                aria-hidden
                className={cn(
                    "absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full",
                    accent ? accent.solid : "bg-foreground",
                )}
            />
        )}
        <span
            className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                accent ? accent.soft : "bg-muted",
            )}
        >
            <Icon aria-hidden className={cn("size-4", accent ? accent.text : "text-foreground")} />
        </span>
        <span className="truncate">{label}</span>
    </Link>
);

interface SidebarProps {
    apiLimitCount: number;
    isPro: boolean;
    /** Called when a link is followed, e.g. to close the mobile drawer. */
    onNavigate?: () => void;
}

const Sidebar = ({ apiLimitCount = 0, isPro = false, onNavigate }: SidebarProps) => {
    const pathname = usePathname();
    const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

    return (
        <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
            <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-5">
                <Logo href="/dashboard" onClick={onNavigate} />
            </div>
            <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-5">
                <NavItem
                    href="/dashboard"
                    label="Dashboard"
                    icon={LayoutDashboard}
                    active={isActive("/dashboard")}
                    onNavigate={onNavigate}
                />
                <p className="mb-2 mt-6 px-2.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Tools
                </p>
                <ul className="space-y-1">
                    {tools.map((tool) => (
                        <li key={tool.href}>
                            <NavItem
                                href={tool.href}
                                label={tool.label}
                                icon={tool.icon}
                                accent={tool.accent}
                                active={isActive(tool.href)}
                                onNavigate={onNavigate}
                            />
                        </li>
                    ))}
                </ul>
                <p className="mb-2 mt-6 px-2.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-muted-foreground">
                    Account
                </p>
                <NavItem
                    href="/settings"
                    label="Settings"
                    icon={Settings}
                    active={isActive("/settings")}
                    onNavigate={onNavigate}
                />
            </nav>
            <div className="shrink-0 border-t border-sidebar-border p-3">
                <FreeCounter isPro={isPro} apiLimitCount={apiLimitCount} onUpgrade={onNavigate} />
            </div>
        </div>
    );
};

export default Sidebar;
