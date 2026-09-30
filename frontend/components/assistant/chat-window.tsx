"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bot, FileCheck, Plus, Send, Sparkles, X } from "lucide-react";

import { ChatMessage } from "./chat-message";
import { SuggestedPrompts } from "./suggested-prompts";

interface Message {
    id: number;
    role: "user" | "assistant";
    content: string;
}

export function ChatWindow() {
    const searchParams = useSearchParams();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [attachedFile, setAttachedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Read redirect search query from full dashboard search bar
    useEffect(() => {
        const query = searchParams.get("q");
        const fileName = searchParams.get("fileName");

        if (query || fileName) {
            const promptStr = fileName
                ? `[Attached file: ${fileName}] ${query ?? ""}`.trim()
                : query ?? "";

            const initialUserMsg: Message = {
                id: Date.now(),
                role: "user",
                content: promptStr,
            };

            const initialAiMsg: Message = {
                id: Date.now() + 1,
                role: "assistant",
                content: `Analyzing your query: "${promptStr}". Here are the latest insights and metrics for your request.`,
            };

            setMessages([initialUserMsg, initialAiMsg]);
        }
    }, [searchParams]);

    function handleSend(messageText?: string) {
        const text = (messageText ?? input).trim();

        if (!text && !attachedFile) {
            return;
        }

        const contentStr = attachedFile
            ? `[Attached file: ${attachedFile.name}] ${text}`
            : text;

        const userMessage: Message = {
            id: Date.now(),
            role: "user",
            content: contentStr,
        };

        setMessages((previousMessages) => [
            ...previousMessages,
            userMessage,
        ]);

        setInput("");
        setAttachedFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";

        // Temporary mock AI response
        setTimeout(() => {
            const assistantMessage: Message = {
                id: Date.now() + 1,
                role: "assistant",
                content: attachedFile
                    ? `I have received and analyzed "${attachedFile.name}". Here is the business summary for your data.`
                    : "This is a temporary AI response. Later, this message will come from your FastAPI AI backend.",
            };

            setMessages((previousMessages) => [
                ...previousMessages,
                assistantMessage,
            ]);
        }, 700);
    }

    function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();
        handleSend();
    }

    function handlePromptSelect(prompt: string) {
        setInput(prompt);
    }

    return (
        <div className="flex h-[calc(100vh-180px)] min-h-[500px] flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">

            {/* Header */}
            <div className="flex items-center gap-3 border-b px-5 py-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <Bot className="h-5 w-5 text-primary" />
                </div>

                <div className="flex-1">
                    <h2 className="text-sm font-semibold">
                        AI Business Assistant
                    </h2>

                    <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-green-500" />

                        <span className="text-xs text-muted-foreground">
                            Ready to help
                        </span>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6">

                {messages.length === 0 ? (

                    /* Empty State */
                    <div className="flex h-full items-center justify-center">
                        <div className="max-w-2xl text-center">

                            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                                <Sparkles className="h-7 w-7 text-primary" />
                            </div>

                            <h3 className="text-lg font-semibold">
                                How can I help you?
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                Ask me about your sales, revenue,
                                customers, business trends, or overall
                                business performance.
                            </p>

                            <SuggestedPrompts
                                onSelect={handlePromptSelect}
                            />

                        </div>
                    </div>

                ) : (

                    /* Messages */
                    <div className="mx-auto flex max-w-3xl flex-col gap-4">

                        {messages.map((message) => (
                            <ChatMessage
                                key={message.id}
                                role={message.role}
                                content={message.content}
                            />
                        ))}

                    </div>
                )}

            </div>

            {/* Input Area */}
            <div className="border-t p-4">

                {/* Attached File Chip Indicator */}
                {attachedFile && (
                    <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                        <FileCheck className="h-4 w-4" />
                        <span className="max-w-[200px] truncate">{attachedFile.name}</span>
                        <button
                            type="button"
                            onClick={() => {
                                setAttachedFile(null);
                                if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            className="hover:opacity-75"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2"
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                                setAttachedFile(e.target.files[0]);
                            }
                        }}
                        className="hidden"
                        accept=".xlsx,.xls,.csv,.tsv,.json,.pdf,.docx"
                    />

                    {/* Plus File Attach Button */}
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        title="Browse & attach file"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-input bg-muted/50 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                    >
                        <Plus className="h-4 w-4" />
                    </button>

                    <input
                        type="text"
                        value={input}
                        onChange={(event) =>
                            setInput(event.target.value)
                        }
                        placeholder={attachedFile ? `Attached: ${attachedFile.name} — Ask anything...` : "Ask about your business..."}
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />

                    <button
                        type="submit"
                        disabled={!input.trim() && !attachedFile}
                        className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Send className="h-4 w-4" />

                        <span className="hidden sm:inline">
                            Send
                        </span>
                    </button>

                </form>

                <p className="mt-2 text-center text-xs text-muted-foreground">
                    AI responses are currently simulated.
                </p>

            </div>

        </div>
    );
}
