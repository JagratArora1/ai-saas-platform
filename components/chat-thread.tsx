"use client";

import type { ChatMessage } from "@/lib/ai";
import { BotAvatar } from "@/components/bot-avatar";
import { UserAvatar } from "@/components/user-avatar";
import { CopyButton } from "@/components/copy-button";
import { Markdown } from "@/components/markdown";

interface Turn {
    prompt: string;
    answer?: string;
}

// Pairs each user message with the reply that follows it.
const toTurns = (messages: ChatMessage[]): Turn[] => {
    const turns: Turn[] = [];
    for (const message of messages) {
        const last = turns[turns.length - 1];
        if (message.role === "user" || !last) {
            turns.push(message.role === "user" ? { prompt: message.content } : { prompt: "", answer: message.content });
        } else {
            last.answer = message.content;
        }
    }
    return turns;
};

const TypingIndicator = () => (
    <div className="flex items-center gap-3 py-1.5 text-sm text-muted-foreground">
        <span aria-hidden className="flex items-center gap-1">
            {[0, 1, 2].map((dot) => (
                <span
                    key={dot}
                    className="size-1.5 rounded-full bg-current motion-safe:animate-typing"
                    style={{ animationDelay: `${dot * 0.15}s` }}
                />
            ))}
        </span>
        Infini is thinking…
    </div>
);

const TurnCard = ({ prompt, answer, pending = false }: Turn & { pending?: boolean }) => (
    <article className="overflow-hidden rounded-2xl border bg-card/70 shadow-soft motion-safe:animate-fade-up">
        {prompt && (
            <div className="flex items-start gap-3 border-b bg-muted/40 px-4 py-3.5 sm:px-5">
                <UserAvatar />
                <div className="min-w-0 flex-1 pt-1">
                    <h3 className="sr-only">You asked</h3>
                    <p className="whitespace-pre-wrap break-words text-sm font-medium leading-6">{prompt}</p>
                </div>
            </div>
        )}
        <div className="flex items-start gap-3 px-4 py-4 sm:px-5">
            <BotAvatar />
            <div className="min-w-0 flex-1 pt-0.5">
                <h3 className="sr-only">Infini answered</h3>
                {pending ? (
                    <TypingIndicator />
                ) : (
                    <>
                        <Markdown>{answer ?? ""}</Markdown>
                        {answer && (
                            <div className="mt-2 -ml-2.5 flex">
                                <CopyButton text={answer} label="Copy answer" />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    </article>
);

interface ChatThreadProps {
    messages: ChatMessage[];
    /** The prompt being answered right now, shown at the top with a typing indicator. */
    pendingPrompt?: string;
    label: string;
}

// The newest exchange comes first, right under the prompt box, and each one
// reads top to bottom: your prompt, then Infini's answer.
export const ChatThread = ({ messages, pendingPrompt, label }: ChatThreadProps) => {
    const turns = toTurns(messages);
    const items = turns.map((turn, index) => ({ key: index, turn, pending: false })).reverse();
    if (pendingPrompt !== undefined) {
        // Same key as the turn it becomes, so the card updates in place.
        items.unshift({ key: turns.length, turn: { prompt: pendingPrompt }, pending: true });
    }
    return (
        <section aria-label={label}>
            <p role="status" className="sr-only">
                {pendingPrompt !== undefined ? "Generating an answer" : turns.length > 0 ? "Answer ready" : ""}
            </p>
            <ol className="space-y-4">
                {items.map(({ key, turn, pending }) => (
                    <li key={key}>
                        <TurnCard prompt={turn.prompt} answer={turn.answer} pending={pending} />
                    </li>
                ))}
            </ol>
        </section>
    );
};
