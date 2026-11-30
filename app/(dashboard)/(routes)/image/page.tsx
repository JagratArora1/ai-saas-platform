"use client";
import axios, { isAxiosError } from "axios";
import * as z from "zod";
import { Download, Images, Ratio } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { amountOptions, formSchema, resolutionOptions } from "./constants";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Select,SelectContent,SelectItem,SelectTrigger ,SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import { getTool } from "@/lib/tools";
import { PageHeader } from "@/components/page-header";
import { PromptComposer } from "@/components/prompt-composer";
import { EmptyState } from "@/components/empty-state";
import { GenerationProgress } from "@/components/generation-progress";
import { useProModal } from "@/hooks/use-pro-modal";
import toast from "react-hot-toast";

const tool = getTool("image");

const examples = [
    "A cosy wooden cabin in a snowy forest at dusk, warm window light, cinematic",
    "An isometric illustration of a tiny futuristic city on a floating island",
    "A watercolour portrait of a red fox wearing a knitted scarf",
    "A studio product photo of a ceramic coffee mug on a marble table",
];

// "1536x1024" -> 1.5, for the placeholder tiles' shape.
const aspectRatioOf = (resolution: string) => {
    const [width, height] = resolution.split("x").map(Number);
    return width && height ? width / height : 1;
};

const ImagePage = () => {
    const proModal = useProModal();
    const  router = useRouter();
    const [images, setImages] = useState<string[]>([]);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            prompt: "",
            amount: "1",
            resolution: "1024x1024"
        }
    });

    const isLoading = form.formState.isSubmitting;
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try{
            setImages([]);
            const response = await axios.post("/api/image",values);
            // The API returns data: URLs (base64 JPEGs).
            setImages(response.data as string[]);
            form.reset();
        } catch(error: unknown){
            if (isAxiosError(error) && error.response?.status === 403) {
                proModal.onOpen();
            }
            else{
                toast.error("Something went wrong")
            }
        } finally{
            router.refresh();
        }
    };

    // The chosen options stay set while the request runs; the placeholders use them.
    const [amount, resolution] = useWatch({ control: form.control, name: ["amount", "resolution"] });
    const fillExample = (example: string) => {
        form.setValue("prompt", example, { shouldValidate: true });
        form.setFocus("prompt");
    };

    return(
        <div className="mx-auto w-full max-w-6xl">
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
                    label="Describe the image"
                    placeholder="Describe the image, e.g. a horse in the Swiss Alps at sunrise"
                    submitLabel="Generate"
                    maxLength={4_000}
                    accent={tool.accent}
                >
                    <FormField
                        control={form.control}
                        name="amount"
                        render={({field}) => (
                            <FormItem className="space-y-0">
                                <FormLabel className="sr-only">Number of images</FormLabel>
                                <Select
                                    disabled={isLoading}
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    defaultValue={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger className="h-9 w-auto bg-background/60">
                                            <Images aria-hidden className="size-4 text-muted-foreground" />
                                            <SelectValue />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {amountOptions.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="resolution"
                        render={({field}) => (
                            <FormItem className="space-y-0">
                                <FormLabel className="sr-only">Image size</FormLabel>
                                <Select
                                    disabled={isLoading}
                                    onValueChange={field.onChange}
                                    value={field.value}
                                    defaultValue={field.value}
                                >
                                    <FormControl>
                                        <SelectTrigger className="h-9 w-auto bg-background/60">
                                            <Ratio aria-hidden className="size-4 text-muted-foreground" />
                                            <SelectValue />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {resolutionOptions.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormItem>
                        )}
                    />
                </PromptComposer>
            </Form>
            <div className="mt-8">
                {isLoading && (
                    <GenerationProgress
                        label={Number(amount) > 1 ? `Creating ${amount} images…` : "Creating your image…"}
                        hint="This can take up to a minute or two. Keep this page open."
                        accent={tool.accent}
                    >
                        <div aria-hidden className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {Array.from({ length: Number(amount) || 1 }, (_, index) => (
                                <Skeleton
                                    key={index}
                                    className="w-full rounded-2xl"
                                    style={{ aspectRatio: aspectRatioOf(resolution) }}
                                />
                            ))}
                        </div>
                    </GenerationProgress>
                )}
                {images.length === 0 && !isLoading && (
                    <EmptyState
                        icon={tool.icon}
                        accent={tool.accent}
                        title="No images yet"
                        description="Describe a subject, a style and the lighting. Choose how many images you want and their shape below the prompt."
                        examples={examples}
                        onExampleSelect={fillExample}
                    />
                )}
                {images.length > 0 && (
                    <section aria-labelledby="image-results-heading">
                        <h2 id="image-results-heading" className="mb-4 text-sm font-medium text-muted-foreground">
                            {images.length === 1 ? "Your image" : `Your ${images.length} images`}
                        </h2>
                        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {images.map((src, index) => (
                                <li
                                    key={index}
                                    className="overflow-hidden rounded-2xl border bg-card shadow-soft motion-safe:animate-fade-up"
                                >
                                    <div className="bg-muted/40">
                                        {/* Width and height only reserve space; the image keeps its own shape. */}
                                        <Image
                                            alt={`Generated image ${index + 1}`}
                                            src={src}
                                            width={1024}
                                            height={1024}
                                            unoptimized
                                            sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw"
                                            className="h-auto w-full"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between gap-2 p-3">
                                        <span className="text-xs text-muted-foreground">Image {index + 1}</span>
                                        {/* Browsers block window.open() on data: URLs, so download through a link. */}
                                        <Button asChild variant="secondary" size="sm">
                                            <a
                                                href={src}
                                                download={`infini-image-${index + 1}.jpg`}
                                                aria-label={`Download image ${index + 1}`}
                                            >
                                                <Download aria-hidden />
                                                Download
                                            </a>
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </div>
    );
}

export default ImagePage;
