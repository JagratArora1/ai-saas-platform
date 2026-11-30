"use client";
import axios, { isAxiosError } from "axios";
import * as z from "zod";
import { Download, Info } from "lucide-react";
import { useForm } from "react-hook-form";
import { formSchema } from "./constants";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SPACE_TIMEOUT_MS } from "@/lib/ai";
import { getTool } from "@/lib/tools";
import { PageHeader } from "@/components/page-header";
import { PromptComposer } from "@/components/prompt-composer";
import { EmptyState } from "@/components/empty-state";
import { GenerationProgress } from "@/components/generation-progress";
import { useProModal } from "@/hooks/use-pro-modal";
import toast from "react-hot-toast";

const tool = getTool("video");

const examples = [
    "Clown fish swimming around a coral reef",
    "Waves crashing on a rocky shore at sunset",
    "A paper boat floating down a rainy street",
    "Time-lapse of clouds rolling over mountains",
];

// The route gives the Space this long before it stops waiting.
const maxMinutes = Math.ceil(SPACE_TIMEOUT_MS / 60_000);

const VideoPage = () => {
    const proModal = useProModal();
    const  router = useRouter();
    const [video, setVideo] = useState<string>();
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            prompt: ""
        }
    });

    const isLoading = form.formState.isSubmitting;
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try{
            setVideo(undefined);
            const response = await axios.post("/api/video", values);
            setVideo(response.data.video);
            form.reset();
        } catch(error: unknown){
            if (isAxiosError(error) && error.response?.status === 403) {
                proModal.onOpen();
            }
            else if (isAxiosError(error) && error.response?.status === 503) {
                toast.error("Free generation quota reached. Please try again later.");
            }
            else{
                toast.error("Something went wrong")
            }
        } finally{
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
                    label="Describe the video"
                    placeholder="Describe a scene, e.g. clown fish swimming around a coral reef"
                    submitLabel="Generate"
                    maxLength={1_000}
                    accent={tool.accent}
                />
            </Form>
            {/* zeroscope_v2_576w is licensed CC BY-NC 4.0. */}
            <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
                <Info aria-hidden className="mt-px size-3.5 shrink-0" />
                <span>
                    Video by zeroscope v2 (non-commercial licence). It runs on a free shared GPU, so a clip
                    can take up to {maxMinutes} minutes.
                </span>
            </p>
            <div className="mt-8">
                {isLoading && (
                    <GenerationProgress
                        label="Rendering your video…"
                        hint={`Free GPUs are shared, so this can take up to ${maxMinutes} minutes. Keep this page open.`}
                        accent={tool.accent}
                    >
                        <Skeleton className="aspect-video w-full rounded-2xl" />
                    </GenerationProgress>
                )}
                {!video && !isLoading && (
                    <EmptyState
                        icon={tool.icon}
                        accent={tool.accent}
                        title="No video yet"
                        description="Describe one simple scene with a clear subject and motion. Short, visual prompts work best."
                        examples={examples}
                        onExampleSelect={fillExample}
                    />
                )}
                {video && (
                    <figure className="overflow-hidden rounded-2xl border bg-card shadow-soft motion-safe:animate-fade-up">
                        <video controls playsInline className="aspect-video w-full bg-black">
                            <source src={video} />
                        </video>
                        <figcaption className="flex flex-wrap items-center justify-between gap-2 p-3">
                            <span className="text-xs text-muted-foreground">
                                Video by zeroscope v2 (CC BY-NC 4.0, non-commercial use)
                            </span>
                            <Button asChild variant="secondary" size="sm">
                                <a href={video} download="infini-video.mp4">
                                    <Download aria-hidden />
                                    Download
                                </a>
                            </Button>
                        </figcaption>
                    </figure>
                )}
            </div>
        </div>
    );
}

export default VideoPage;
