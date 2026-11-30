"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { THEME_STORAGE_KEY, type Theme } from "@/lib/theme";

// The theme lives on <html class="dark">. This tiny store lets every toggle
// on the page re-render when one of them changes it.
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

const getTheme = (): Theme =>
    document.documentElement.classList.contains("dark") ? "dark" : "light";

// The server renders the dark theme (see app/layout.tsx).
const getServerTheme = (): Theme => "dark";

const setTheme = (theme: Theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Storage can be blocked (private mode); the choice then lasts for this page only.
    }
    listeners.forEach((listener) => listener());
};

interface ThemeToggleProps {
    className?: string;
}

export const ThemeToggle = ({ className }: ThemeToggleProps) => {
    const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
    const next: Theme = theme === "dark" ? "light" : "dark";
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setTheme(next)}
            aria-label={`Switch to ${next} theme`}
            title={`Switch to ${next} theme`}
            className={cn("text-muted-foreground hover:text-foreground", className)}
        >
            {theme === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
        </Button>
    );
};
