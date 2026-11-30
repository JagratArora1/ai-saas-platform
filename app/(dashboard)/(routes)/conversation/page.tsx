"use client";
import axios, { isAxiosError } from "axios";
import * as z from "zod";
import { RotateCcw } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { formSchema } from "./constants";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form } from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ChatMessage } from "@/lib/ai";
import { getTool } from "@/lib/tools";
import { PageHeader } from "@/components/page-header";
import { PromptComposer } from "@/components/prompt-composer";
import { EmptyState } from "@/components/empty-state";
import { ChatThread } from "@/components/chat-thread";
import { useProModal } from "@/hooks/use-pro-modal";
import toast from "react-hot-toast";

const tool = getTool("conversation");

const examples = [
    "Explain how HTTPS keeps my data private, in simple terms",
    "Plan a three-day trip to Kyoto on a student budget",
    "Write a polite follow-up email after a job interview",
    "Compare SQL and NoSQL databases in a short table",
];

const ConversationPage = () => {
    const proModal = useProModal();
    const  router = useRouter();
    const [messages,setMessages] = useState<ChatMessage[]>([]);
    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            prompt: ""
        }
    });

    const isLoading = form.formState.isSubmitting;
    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try{
            const userMessage: ChatMessage = {
                role: "user",
                content: values.prompt
            };
            const newMessages = [...messages, userMessage];

            const response = await axios.post("/api/conversation",{
                messages: newMessages
            });

            setMessages((current) => [...current,userMessage,response.data]);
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

    // The prompt stays in the (disabled) box while it is being answered.
    const prompt = useWatch({ control: form.control, name: "prompt" });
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
                actions={
                    messages.length > 0 && (
                        <Button variant="outline" size="sm" onClick={() => setMessages([])} disabled={isLoading}>
                            <RotateCcw aria-hidden />
                            New chat
                        </Button>
                    )
                }
            />
            <Form {...form}>
                <PromptComposer
                    onSubmit={form.handleSubmit(onSubmit)}
                    isLoading={isLoading}
                    label="Message"
                    placeholder="Ask anything, e.g. how do I calculate the area of a circle?"
                    submitLabel="Send"
                    loadingLabel="Thinking…"
                    maxLength={20_000}
                    accent={tool.accent}
                />
            </Form>
            <div className="mt-8">
                {messages.length === 0 && !isLoading ? (
                    <EmptyState
                        icon={tool.icon}
                        accent={tool.accent}
                        title="Start a conversation"
                        description="Ask a question, brainstorm an idea or get help with writing. Infini keeps the context of this chat until you start a new one or leave the page."
                        examples={examples}
                        onExampleSelect={fillExample}
                    />
                ) : (
                    <ChatThread
                        label="Conversation"
                        messages={messages}
                        pendingPrompt={isLoading && prompt ? prompt : undefined}
                    />
                )}
            </div>
        </div>
    );
}

export default ConversationPage;
