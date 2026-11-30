"use client";
import axios, { isAxiosError } from "axios";
import * as z from "zod";
import { Download, Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { formSchema } from "./constants";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MUSIC_SECONDS, SPACE_TIMEOUT_MS } from "@/lib/ai";
import { getTool } from "@/lib/tools";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { PromptComposer } from "@/components/prompt-composer";
import { EmptyState } from "@/components/empty-state";
import { GenerationProgress } from "@/components/generation-progress";
import { useProModal } from "@/hooks/use-pro-modal";
import toast from "react-hot-toast";

const tool = getTool("music");

const examples = [
    "Calm lo-fi piano with soft rain in the background",
    "Upbeat synthwave with punchy drums",
    "Warm acoustic guitar folk melody",
    "Epic orchestral trailer music with big drums",
];

// The route gives the Space this long before it stops waiting.
const maxMinutes = Math.ceil(SPACE_TIMEOUT_MS / 60_000);

// Bar heights for the decorative equaliser shown while a track renders.
const bars = [40, 70, 55, 90, 65, 80, 45, 75, 60, 85, 50, 70, 40, 65, 55, 80, 45, 70, 60, 50];

const MusicPage = () => {
    const proModal = useProModal();
    const  router = useRouter();
    const [music, setMusic] = useState<string>();
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            prompt: ""
        }
    });

    const isLoading = form.formState.isSubmitting;
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            setMusic(undefined);
            const response = await axios.post("/api/music", values);
            setMusic(response.data.audio);
            form.reset();
        } catch (error: unknown) {
            if (isAxiosError(error) && error.response?.status === 403) {
                proModal.onOpen();
            }
            else if (isAxiosError(error) && error.response?.status === 503) {
                toast.error("Free generation quota reached. Please try again later.");
            }
            else{
                toast.error("Something went wrong")
            }
        } finally {
            router.refresh();
        }
    };

    const fillExample = (example: string) => {
        form.setValue("prompt", example, { shouldValidate: true });
        form.setFocus("prompt");
    };

    return(
        <div className="mx-auto w-full max-w-4xl">
            <PageHeader
                title={tool.label}
                description={tool.description}
                icon={tool.icon}
                accent={tool.accent}
                meta={tool.poweredBy}
            />
            <Form {...form}>
                <PromptComposer
                    onSubmit={form.handleSubmit(onSubmit)}
                    isLoading={isLoading}
                    label="Describe the music"
                    placeholder="Describe the music, e.g. a gentle piano solo"
                    submitLabel="Generate"
                    maxLength={1_000}
                    accent={tool.accent}
                />
            </Form>
            {/* Attribution for Stable Audio 3, which is under the Stability AI Community License. */}
            <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
                <Info aria-hidden className="mt-px size-3.5 shrink-0" />
                <span>
                    Powered by Stability AI. Tracks are {MUSIC_SECONDS} seconds long and run on a free shared
                    GPU, so they can take up to {maxMinutes} minutes.
                </span>
            </p>
            <div className="mt-8">
                {isLoading && (
                    <GenerationProgress
                        label="Composing your track…"
                        hint={`Free GPUs are shared, so this can take up to ${maxMinutes} minutes. Keep this page open.`}
                        accent={tool.accent}
                    >
                        <div aria-hidden className="flex h-28 items-end justify-center gap-1.5 rounded-2xl border bg-card/60 p-6">
                            {bars.map((height, index) => (
                                <span
                                    key={index}
                                    className={cn("w-1.5 origin-bottom rounded-full opacity-70 motion-safe:animate-equalizer", tool.accent.solid)}
                                    style={{ height: `${height}%`, animationDelay: `${(index % 7) * 0.12}s` }}
                                />
                            ))}
                        </div>
                    </GenerationProgress>
                )}
                {!music && !isLoading && (
                    <EmptyState
                        icon={tool.icon}
                        accent={tool.accent}
                        title="No music yet"
                        description="Describe the genre, mood and instruments. You'll get a short clip you can play and download."
                        examples={examples}
                        onExampleSelect={fillExample}
                    />
                )}
                {music && (
                    <figure className="rounded-2xl border bg-card p-4 shadow-soft motion-safe:animate-fade-up sm:p-5">
                        <figcaption className="mb-4 flex flex-wrap items-center gap-3">
                            <span className={cn("flex size-10 items-center justify-center rounded-xl", tool.accent.soft)}>
                                <tool.icon aria-hidden className={cn("size-5", tool.accent.text)} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block text-sm font-medium">Your track</span>
                                <span className="block text-xs text-muted-foreground">
                                    {MUSIC_SECONDS}-second WAV · Powered by Stability AI
                                </span>
                            </span>
                            <Button asChild variant="secondary" size="sm">
                                <a href={music} download="infini-music.wav">
                                    <Download aria-hidden />
                                    Download
                                </a>
                            </Button>
                        </figcaption>
                        <audio controls className="w-full" src={music} />
                    </figure>
                )}
            </div>
        </div>
    );
}

export default MusicPage;
