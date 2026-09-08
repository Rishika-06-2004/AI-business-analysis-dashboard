import { MessageCircle, Sparkles } from "lucide-react";

export default function AssistantPage() {
    return (
        <main className="min-h-screen bg-background">
            <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">

                {/* Header */}
                <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                        <Sparkles className="h-5 w-5 text-primary" />
                    </div>

                    <div>
                        <h1 className="text-2xl font-semibold">
                            AI Business Assistant
                        </h1>

                        <p className="text-sm text-muted-foreground">
                            Ask questions about your business performance
                        </p>
                    </div>
                </div>

                {/* Chat area */}
                <div className="flex flex-1 items-center justify-center rounded-2xl border bg-card">
                    <div className="text-center">
                        <MessageCircle className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />

                        <h2 className="text-lg font-medium">
                            Your AI Assistant
                        </h2>

                        <p className="mt-2 max-w-md text-sm text-muted-foreground">
                            Ask about sales, revenue, customers, trends, and business
                            performance.
                        </p>
                    </div>
                </div>

            </div>
        </main>
    );
}
