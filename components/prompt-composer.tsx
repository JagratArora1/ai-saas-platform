"use client";

import {
    useEffect,
    useRef,
    type FormEventHandler,
    type KeyboardEvent,
    type ReactNode,
} from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { ArrowUp, LoaderCircle } from "lucide-react";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { ToolAccent } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface PromptComposerProps {
    /** The page's `form.handleSubmit(onSubmit)`. */
    onSubmit: FormEventHandler<HTMLFormElement>;
    isLoading: boolean;
    /** Accessible name of the prompt field. */
    label: string;
    placeholder: string;
    submitLabel: string;
    loadingLabel?: string;
    maxLength?: number;
    accent?: ToolAccent;
    /** Extra controls in the toolbar, e.g. the image amount and size. */
    children?: ReactNode;
}

type PromptValues = { prompt: string };

// The prompt box shared by every tool. It must sit inside the page's
// <Form {...form}> provider; the page keeps its own submit handler and schema.
export const PromptComposer = ({
    onSubmit,
    isLoading,
    label,
    placeholder,
    submitLabel,
    loadingLabel = "Generating…",
    maxLength,
    accent,
    children,
}: PromptComposerProps) => {
    const { setFocus } = useFormContext<PromptValues>();
    const prompt = useWatch<PromptValues, "prompt">({ name: "prompt" }) ?? "";

    // The field is disabled while a request runs, which drops keyboard focus.
    // Put it back afterwards on keyboard-and-mouse devices (on phones this
    // would reopen the on-screen keyboard over the result), unless something
    // else such as the upgrade dialog has taken focus.
    const wasLoading = useRef(isLoading);
    useEffect(() => {
        const finished = wasLoading.current && !isLoading;
        wasLoading.current = isLoading;
        if (!finished) {
            return;
        }
        const focusIsFree = !document.activeElement || document.activeElement === document.body;
        if (focusIsFree && window.matchMedia("(pointer: fine)").matches) {
            setFocus("prompt");
        }
    }, [isLoading, setFocus]);

    // Enter sends; Shift+Enter adds a line. Skipped while an IME is composing.
    const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
        }
    };

    const showCounter = maxLength !== undefined && prompt.length >= maxLength * 0.8;

    return (
        <form
            onSubmit={onSubmit}
            aria-busy={isLoading}
            className={cn(
                "relative rounded-2xl border bg-card/80 shadow-soft backdrop-blur-xl transition-[border-color,box-shadow] focus-within:ring-4",
                accent ? accent.ring : "focus-within:border-ring/60 focus-within:ring-ring/20",
            )}
        >
            <FormField
                name="prompt"
                render={({ field }) => (
                    <FormItem className="space-y-0">
                        <FormLabel className="sr-only">{label}</FormLabel>
                        <FormControl>
                            <Textarea
                                {...field}
                                rows={2}
                                placeholder={placeholder}
                                maxLength={maxLength}
                                disabled={isLoading}
                                onKeyDown={onKeyDown}
                                className="field-sizing-content max-h-60 min-h-[4.75rem] resize-none border-0 bg-transparent px-4 pb-2 pt-4 text-base shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 sm:px-5 md:text-[0.9375rem]"
                            />
                        </FormControl>
                        <FormMessage className="px-4 pb-1 text-xs sm:px-5" />
                    </FormItem>
                )}
            />
            <div className="flex flex-wrap items-center gap-2 px-3 pb-3 sm:px-4">
                {children}
                <div className="ml-auto flex items-center gap-3">
                    {showCounter && (
                        <span className="text-xs tabular-nums text-muted-foreground">
                            {prompt.length} / {maxLength}
                        </span>
                    )}
                    <span className="hidden items-center gap-1.5 text-xs text-muted-foreground lg:inline-flex">
                        <kbd className="kbd">Enter</kbd>
                        to {submitLabel.toLowerCase()}
                        <span aria-hidden>·</span>
                        <kbd className="kbd">Shift</kbd>
                        <span aria-hidden>+</span>
                        <kbd className="kbd">Enter</kbd>
                        new line
                    </span>
                    <Button type="submit" variant="premium" disabled={isLoading} className="min-w-28">
                        {isLoading ? (
                            <>
                                <LoaderCircle aria-hidden className="animate-spin" />
                                {loadingLabel}
                            </>
                        ) : (
                            <>
                                {submitLabel}
                                <ArrowUp aria-hidden />
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </form>
    );
};
