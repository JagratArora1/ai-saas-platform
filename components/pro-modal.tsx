"use client";

import { useProModal } from "@/hooks/use-pro-modal";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "./ui/badge";
import { Check, LoaderCircle, Lock, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { tools } from "@/lib/tools";
import { MAX_FREE_COUNTS } from "@/constants";
import { PRO_PLAN } from "@/lib/plans";

export const ProModal = () => {
    const proModal = useProModal();
    const [loading,setLoading]=useState(false);
    const onSubscribe = async () => {
        try{
            setLoading(true);
            const response = await axios.post("/api/stripe");
            window.location.href = response.data.url;
        } catch {
            toast.error("Something went wrong")
        } finally{
            setLoading(false);
        }
    }

    return(
        <Dialog open={proModal.isOpen} onOpenChange={proModal.onClose}>
            <DialogContent className="max-w-md gap-0 overflow-hidden p-0">
                <div className="relative isolate px-6 pb-6 pt-8 text-center">
                    <div
                        aria-hidden
                        className="absolute inset-0 -z-10 bg-[radial-gradient(80%_100%_at_50%_0%,color-mix(in_oklab,var(--brand-2)_22%,transparent),transparent)]"
                    />
                    <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-gradient-brand shadow-glow">
                        <Zap aria-hidden className="size-6 fill-white text-white" />
                    </div>
                    <DialogHeader className="items-center space-y-2 text-center sm:text-center">
                        <DialogTitle className="flex items-center gap-2 text-xl">
                            Upgrade to Infini
                            <Badge variant="premium" className="uppercase">pro</Badge>
                        </DialogTitle>
                        <DialogDescription className="max-w-sm text-pretty">
                            Unlimited generations across every tool, instead of {MAX_FREE_COUNTS} on the free plan.
                        </DialogDescription>
                    </DialogHeader>
                </div>
                <div className="px-6">
                    <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Unlimited access to
                    </p>
                    <ul className="divide-y rounded-xl border">
                        {tools.map((tool) => (
                            <li key={tool.id} className="flex items-center gap-3 px-3 py-2.5">
                                <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", tool.accent.soft)}>
                                    <tool.icon aria-hidden className={cn("size-4", tool.accent.text)} />
                                </span>
                                <span className="flex-1 text-sm font-medium">{tool.label}</span>
                                <Check aria-hidden className="size-4 text-brand-ink" />
                            </li>
                        ))}
                    </ul>
                </div>
                <DialogFooter className="flex-col gap-3 px-6 pb-6 pt-5 sm:flex-col sm:space-x-0">
                    <Button
                        disabled={loading}
                        onClick={onSubscribe}
                        size="lg"
                        variant="premium"
                        className="w-full"
                        aria-busy={loading}
                    >
                        {loading ? (
                            <>
                                <LoaderCircle aria-hidden className="animate-spin" />
                                Opening checkout…
                            </>
                        ) : (
                            <>
                                <Zap aria-hidden className="fill-white" />
                                Upgrade for {PRO_PLAN.price}/month
                            </>
                        )}
                    </Button>
                    <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                        <Lock aria-hidden className="size-3.5" />
                        Secure checkout by Stripe. Manage your plan from Settings.
                    </p>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
