"use client";
import { Toaster } from "react-hot-toast"

// Toasts take the theme's popover colours so they match light and dark mode.
export const ToasterProvider = () => {
    return (
        <Toaster
            position="top-center"
            toastOptions={{
                style: {
                    background: "var(--popover)",
                    color: "var(--popover-foreground)",
                    border: "1px solid var(--border)",
                    borderRadius: "0.75rem",
                    boxShadow: "0 1px 2px 0 var(--shadow-color), 0 24px 48px -16px var(--shadow-color)",
                    fontSize: "0.875rem",
                },
            }}
        />
    );
}
