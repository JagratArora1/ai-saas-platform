"use client";

import { Children, isValidElement, type ComponentProps, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { CopyButton } from "@/components/copy-button";

// Flattens rendered children back to plain text, for the copy button.
const toText = (node: ReactNode): string => {
    if (typeof node === "string" || typeof node === "number") {
        return String(node);
    }
    if (Array.isArray(node)) {
        return node.map(toText).join("");
    }
    if (isValidElement<{ children?: ReactNode }>(node)) {
        return toText(node.props.children);
    }
    return "";
};

// A fenced code block with its language and a copy button.
const CodeBlock = ({ children, ...props }: ComponentProps<"pre">) => {
    const code = Children.toArray(children)[0];
    let language = "";
    let text = "";
    if (isValidElement<{ className?: string; children?: ReactNode }>(code)) {
        language = /language-([\w+#-]+)/.exec(code.props.className ?? "")?.[1] ?? "";
        text = toText(code.props.children).replace(/\n$/, "");
    }
    return (
        <div className="my-4 overflow-hidden rounded-xl border border-code-border bg-code text-code-foreground">
            <div className="flex items-center justify-between gap-2 border-b border-code-border py-1 pl-4 pr-1.5">
                <span className="font-mono text-xs text-code-muted">{language || "code"}</span>
                <CopyButton
                    text={text}
                    label="Copy code"
                    className="text-code-muted hover:bg-white/10 hover:text-code-foreground"
                />
            </div>
            <pre {...props} className="overflow-x-auto p-4 font-mono text-[0.8125rem] leading-6">
                {children}
            </pre>
        </div>
    );
};

const components: Components = {
    pre: ({ node: _node, ...props }) => <CodeBlock {...props} />,
    // Links from model output open in a new tab without passing the referrer.
    a: ({ node: _node, ...props }) => <a {...props} target="_blank" rel="noopener noreferrer nofollow" />,
};

interface MarkdownProps {
    children: string;
}

// Renders model output as Markdown. react-markdown escapes raw HTML, and
// images are dropped so a reply cannot load remote content.
export const Markdown = ({ children }: MarkdownProps) => {
    return (
        <div className="markdown">
            <ReactMarkdown components={components} disallowedElements={["img"]} unwrapDisallowed>
                {children}
            </ReactMarkdown>
        </div>
    );
};
