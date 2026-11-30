import { Download, PenLine, UserPlus } from "lucide-react";
import { MAX_FREE_COUNTS } from "@/constants";
import { SectionHeading } from "./section-heading";

const steps = [
    {
        icon: UserPlus,
        title: "Create a free account",
        description: `Sign up in seconds. You get ${MAX_FREE_COUNTS} free generations to try every tool, with no card needed.`,
    },
    {
        icon: PenLine,
        title: "Pick a tool and describe it",
        description:
            "Write a prompt or start from an example. Choose options such as how many images you want and their shape.",
    },
    {
        icon: Download,
        title: "Copy, download, repeat",
        description:
            "Copy answers and code, or download images, video and audio. Upgrade to Pro when you need more.",
    },
];

export const HowItWorks = () => {
    return (
        <section
            id="how-it-works"
            aria-labelledby="how-heading"
            className="border-y bg-card/30"
        >
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
                <SectionHeading
                    id="how-heading"
                    eyebrow="How it works"
                    title="From idea to result in three steps"
                />
                <ol className="mt-14 grid gap-4 md:grid-cols-3">
                    {steps.map((step, index) => (
                        <li key={step.title} className="relative rounded-2xl border bg-card p-6 shadow-soft">
                            <div className="flex items-center gap-3">
                                <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-brand text-white shadow-glow">
                                    <step.icon aria-hidden className="size-5" />
                                </span>
                                <span className="font-mono text-xs text-muted-foreground">
                                    Step {index + 1}
                                </span>
                            </div>
                            <h3 className="mt-5 text-lg font-semibold">{step.title}</h3>
                            <p className="mt-1.5 text-sm text-muted-foreground">{step.description}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};
