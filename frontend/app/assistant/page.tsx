import { ChatWindow } from "@/components/assistant/chat-window";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AssistantPage() {
    return (
        <main className="min-h-screen bg-background">
            <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">

                {/* Page Header */}
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold">
                            AI Business Assistant
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Ask questions and get insights about your business.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href="/"
                            className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-accent transition"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>Back Home</span>
                        </Link>
                        <ThemeToggle />
                    </div>
                </div>

                {/* Chat */}
                <ChatWindow />

            </div>
        </main>
    );
}
