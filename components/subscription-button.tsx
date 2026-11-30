"use client";
import { CreditCard, LoaderCircle, Zap } from "lucide-react";
import { Button } from "./ui/button";
import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";

interface SubscriptionButtonProps{
    isPro:boolean;
}

export const SubscriptionButton = ({
    isPro = false
}: SubscriptionButtonProps) => {
    const [loading,setLoading] = useState(false);
    const onClick = async () => {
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
        <Button
            disabled={loading}
            variant={isPro ? "outline" : "premium"}
            onClick={onClick}
            aria-busy={loading}
            className="min-w-48"
        >
            {loading ? (
                <LoaderCircle aria-hidden className="animate-spin" />
            ) : isPro ? (
                <CreditCard aria-hidden />
            ) : (
                <Zap aria-hidden className="fill-white" />
            )}
            {loading ? "Opening Stripe…" : isPro ? "Manage subscription" : "Upgrade to Pro"}
        </Button>
    )
}
