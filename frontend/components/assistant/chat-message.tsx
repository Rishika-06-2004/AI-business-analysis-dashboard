import { Bot, FileCheck, User } from "lucide-react";

interface ChatMessageProps {
    role: "user" | "assistant";
    content: string;
    attachmentName?: string;
}

export function ChatMessage({ role, content, attachmentName }: ChatMessageProps) {
    const isUser = role === "user";

    return (
        <div
            className={`flex w-full min-w-0 items-start gap-3 ${isUser ? "justify-end" : "justify-start"
                }`}
        >
            {!isUser && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Bot className="h-4 w-4 text-primary" />
                </div>
            )}

            <div className={`flex w-fit min-w-0 max-w-[calc(100%-2.75rem)] flex-col ${isUser ? "items-end sm:max-w-[78%]" : "items-start sm:max-w-[78%]"}`}>
                <div
                    className={`min-w-0 max-w-full whitespace-pre-wrap px-4 py-3 text-sm [overflow-wrap:anywhere] ${isUser
                            ? "rounded-2xl rounded-tr-md bg-primary text-primary-foreground"
                            : "rounded-2xl rounded-tl-md border border-border/60 bg-muted text-foreground"
                        }`}
                >
                    {content}
                </div>

                {isUser && attachmentName && (
                    <div className="mt-1.5 flex max-w-full min-w-0 items-center gap-2 rounded-xl border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground">
                        <FileCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
                        <span className="min-w-0 [overflow-wrap:anywhere]">{attachmentName}</span>
                    </div>
                )}
            </div>

            {isUser && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    <User className="h-4 w-4" />
                </div>
            )}
        </div>
    );
}