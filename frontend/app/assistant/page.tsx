import { Suspense } from "react";
import { ChatWindow } from "@/components/assistant/chat-window";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowLeft, LayoutDashboard, Loader2 } from "lucide-react";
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

                    <div className="flex items-center gap-2.5">
                        <Link
                            href="/full_dashboard"
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground shadow-xs hover:bg-accent transition"
                        >
                            <LayoutDashboard className="h-4 w-4 text-primary" />
                            <span>Dashboard</span>
                        </Link>

                        <Link
                            href="/"
                            className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-xs hover:bg-accent transition"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>Home</span>
                        </Link>

                        <ThemeToggle />
                    </div>
                </div>

                {/* Chat */}
                <Suspense fallback={
                    <div className="flex h-[400px] items-center justify-center rounded-2xl border bg-card p-6">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                    </div>
                }>
                    <ChatWindow />
                </Suspense>

            </div>
        </main>
    );
}
