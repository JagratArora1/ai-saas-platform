import { ChevronDown } from "lucide-react";
import { MAX_FREE_COUNTS } from "@/constants";
import { MAX_IMAGES, MUSIC_SECONDS, SPACE_TIMEOUT_MS } from "@/lib/ai";
import { PRO_PLAN } from "@/lib/plans";
import { SectionHeading } from "./section-heading";

const maxMinutes = Math.ceil(SPACE_TIMEOUT_MS / 60_000);

const faqs = [
    {
        question: "What can I create with Infini?",
        answer: `Five things: conversations with an AI assistant, code from a plain-language description, images from a prompt (up to ${MAX_IMAGES} at a time, square, landscape or portrait), short video clips and ${MUSIC_SECONDS}-second music clips.`,
    },
    {
        question: "How does the free plan work?",
        answer: `Every account gets ${MAX_FREE_COUNTS} free generations to use across all five tools. Each request counts as one, and a generation that fails isn't counted. You don't need a credit card to sign up.`,
    },
    {
        question: "What does Pro include?",
        answer: `Unlimited generations on every tool for ${PRO_PLAN.price} a month. You pay through Stripe's secure checkout and can manage your subscription from Settings.`,
    },
    {
        question: "Why can video and music take a while?",
        answer: `They run on free, shared GPUs on Hugging Face, so a clip can take up to ${maxMinutes} minutes. When the shared quota is busy, Infini asks you to try again later.`,
    },
    {
        question: "Can I use what I make commercially?",
        answer: "Check the licences first. Video comes from zeroscope v2, which is licensed CC BY-NC 4.0 for non-commercial use only. Music comes from Stability AI's Stable Audio 3 under the Stability AI Community License.",
    },
    {
        question: "Are my results saved?",
        answer: "No. Results stay on the page until you leave it, so copy answers and code, and download the images, video and music you want to keep.",
    },
];

export const Faq = () => {
    return (
        <section id="faq" aria-labelledby="faq-heading" className="border-t bg-card/30">
            <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 sm:py-28">
                <SectionHeading id="faq-heading" eyebrow="FAQ" title="Questions, answered" />
                <div className="mt-12 divide-y rounded-2xl border bg-card shadow-soft">
                    {faqs.map((faq) => (
                        <details key={faq.question} className="group px-5 sm:px-6">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-5 text-left font-medium outline-hidden focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
                                {faq.question}
                                <ChevronDown
                                    aria-hidden
                                    className="size-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                                />
                            </summary>
                            <p className="-mt-1 pb-5 text-sm leading-relaxed text-muted-foreground">{faq.answer}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
};
