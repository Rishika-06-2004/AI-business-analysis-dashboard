"use client";

import { Bot, Sparkles } from "lucide-react";

export function ChatWindow() {
    return (
        <div className="flex h-[calc(100vh-180px)] min-h-[500px] flex-col overflow-hidden rounded-2xl border bg-card shadow-sm">

            {/* Chat Header */}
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

            {/* Chat Messages Area */}
            <div className="flex flex-1 items-center justify-center overflow-y-auto p-6">
                <div className="max-w-md text-center">

                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10">
                        <Sparkles className="h-7 w-7 text-primary" />
                    </div>

                    <h3 className="text-lg font-semibold">
                        How can I help you?
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Ask me about your sales, revenue, customers, business trends,
                        or overall business performance.
                    </p>
                </div>
            </div>

            {/* Input Area - UI only for now */}
            <div className="border-t p-4">
                <div className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2">
                    <input
                        type="text"
                        placeholder="Ask about your business..."
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />

                    <button
                        type="button"
                        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                    >
                        Send
                    </button>
                </div>

                <p className="mt-2 text-center text-xs text-muted-foreground">
                    AI responses will be connected later.
                </p>
            </div>

        </div>
    );
}
