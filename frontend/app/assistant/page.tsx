import { ChatWindow } from "@/components/assistant/chat-window";

export default function AssistantPage() {
    return (
        <main className="min-h-screen bg-background">
            <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">

                {/* Page Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-semibold">
                        AI Business Assistant
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Ask questions and get insights about your business.
                    </p>
                </div>

                {/* Chat */}
                <ChatWindow />

            </div>
        </main>
    );
}
