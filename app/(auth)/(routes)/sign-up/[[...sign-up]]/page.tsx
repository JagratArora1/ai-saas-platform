import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { Sparkles } from "lucide-react";
import { MAX_FREE_COUNTS } from "@/constants";

export const metadata: Metadata = {
  title: "Create your account",
};

export default function Page() {
  return (
    <>
      <p className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card/70 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur">
        <Sparkles aria-hidden className="size-3.5 text-brand-ink" />
        {MAX_FREE_COUNTS} free generations · No credit card required
      </p>
      <SignUp />
    </>
  );
}
