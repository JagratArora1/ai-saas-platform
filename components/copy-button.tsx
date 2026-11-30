"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CopyButtonProps {
    text: string;
    /** Accessible name, e.g. "Copy code". The visible text stays "Copy". */
    label?: string;
    className?: string;
}

export const CopyButton = ({ text, label = "Copy", className }: CopyButtonProps) => {
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) {
            return;
        }
        const id = window.setTimeout(() => setCopied(false), 2000);
        return () => window.clearTimeout(id);
    }, [copied]);

    const onCopy = async () => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(true);
        } catch {
            toast.error("Couldn't copy to the clipboard");
        }
    };

    return (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCopy}
            aria-label={copied ? "Copied" : label}
            className={cn("h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-foreground", className)}
        >
            {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
            <span aria-hidden>{copied ? "Copied" : "Copy"}</span>
        </Button>
    );
};
