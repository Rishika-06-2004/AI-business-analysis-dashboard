"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bot, FileCheck, Loader2, Plus, Send, Sparkles, X } from "lucide-react";

import { ApiError, askFileQuestion, uploadChatFile } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";
import { ChatMessage } from "./chat-message";
import { SuggestedPrompts } from "./suggested-prompts";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    attachmentName?: string;
}

export function ChatWindow() {
    const { user } = useAuth();
    const searchParams = useSearchParams();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState(() => searchParams.get("q") ?? "");
    const [attachedFile, setAttachedFile] = useState<File | null>(null);
    const [fileName, setFileName] = useState<string | null>(null);
    const [fileId, setFileId] = useState<string | null>(null);
    const [fileToken, setFileToken] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    function clearStoredFile() {
        try {
            sessionStorage.removeItem("dashboard_file_id");
            sessionStorage.removeItem("dashboard_file_token");
            sessionStorage.removeItem("dashboard_filename");
        } catch {
            // Ignore storage errors.
        }
    }

    // Reuse the file already uploaded from the home page or dashboard instead
    // of asking the user to upload it again here.
    useEffect(() => {
        try {
            const storedId = sessionStorage.getItem("dashboard_file_id");
            if (storedId) {
                setFileId(storedId);
                setFileToken(sessionStorage.getItem("dashboard_file_token"));
                setFileName(
                    sessionStorage.getItem("dashboard_filename") ??
                    searchParams.get("fileName") ??
                    "Previously uploaded file"
                );
                return;
            }
        } catch {
            // sessionStorage can be unavailable; fall through to the prompt.
        }

        const queryFileName = searchParams.get("fileName");
        if (queryFileName) {
            setError(
                `"${queryFileName}" was selected on the dashboard but was not uploaded. Attach it here to ask questions about it.`
            );
        }
    }, [searchParams]);

    async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        event.currentTarget.value = "";
        if (!file) return;
        if (!user?.userId) {
            setError("Please log in before uploading a file.");
            return;
        }

        setAttachedFile(file);
        setFileId(null);
        setFileToken(null);
        setError(null);
        setIsUploading(true);

        try {
            const result = await uploadChatFile(
                file,
                user.userId!,
                user.organizationId ?? null
            );
            setFileId(result.file_id);
            setFileToken(result.file_token ?? null);
            setFileName(result.filename);
            sessionStorage.setItem("dashboard_file_id", result.file_id);
            sessionStorage.setItem("dashboard_filename", result.filename);
            if (result.file_token) {
                sessionStorage.setItem("dashboard_file_token", result.file_token);
            } else {
                sessionStorage.removeItem("dashboard_file_token");
            }
        } catch (uploadError) {
            setAttachedFile(null);
            setError(
                uploadError instanceof ApiError
                    ? `Upload failed: ${uploadError.message}`
                    : "We couldn't upload that file. Check your connection and try again."
            );
        } finally {
            setIsUploading(false);
        }
    }

    async function handleSend(messageText?: string) {
        const text = (messageText ?? input).trim();

        if (!text || !fileId || isUploading || isSending) {
            return;
        }

        const userMessage: Message = {
            id: crypto.randomUUID(),
            role: "user",
            content: text,
            attachmentName: attachedFile?.name ?? fileName ?? undefined,
        };

        setMessages((previousMessages) => [...previousMessages, userMessage]);
        setInput("");
        setError(null);
        setIsSending(true);

        try {
            const result = await askFileQuestion(fileId, text, fileToken);
            const assistantMessage: Message = {
                id: crypto.randomUUID(),
                role: "assistant",
                content: result.answer,
            };
            setMessages((previousMessages) => [...previousMessages, assistantMessage]);
        } catch (requestError) {
            if (
                requestError instanceof ApiError &&
                (requestError.status === 401 || requestError.status === 403)
            ) {
                setFileId(null);
                setFileToken(null);
                setFileName(null);
                clearStoredFile();
                setError(
                    "Your access to that file expired. Please attach it again to continue."
                );
            } else {
                setError(
                    requestError instanceof ApiError
                        ? `We couldn't get an answer: ${requestError.message}`
                        : "We couldn't get an answer. Check your connection and try again."
                );
            }
        } finally {
            setIsSending(false);
        }
    }

    function handleSubmit(
        event: React.FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();
        void handleSend();
    }

    function handlePromptSelect(prompt: string) {
        setInput(prompt);
    }

    const displayFileName = attachedFile?.name ?? fileName;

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
                        <span className={`h-2 w-2 rounded-full ${isUploading || isSending ? "animate-pulse bg-amber-500" : fileId ? "bg-green-500" : "bg-muted-foreground/50"}`} />

                        <span className="text-xs text-muted-foreground">
                            {isUploading ? "Uploading file..." : isSending ? "Preparing answer..." : fileId ? "File ready" : "Attach a file to begin"}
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
                                Ask questions about the contents of your uploaded PDF, CSV, or Excel file.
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
                                attachmentName={message.attachmentName}
                            />
                        ))}

                        {isSending && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Reading your file...</span>
                            </div>
                        )}

                    </div>
                )}

            </div>

            {/* Input Area */}
            <div className="border-t p-4">

                {/* Attached File Chip Indicator */}
                {displayFileName && (
                    <div className="mb-2 inline-flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-medium text-primary">
                        {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileCheck className="h-4 w-4" />}
                        <span className="max-w-[200px] truncate">{displayFileName}</span>
                        <button
                            type="button"
                            onClick={() => {
                                setAttachedFile(null);
                                setFileName(null);
                                setFileId(null);
                                setFileToken(null);
                                setError(null);
                                clearStoredFile();
                                if (fileInputRef.current) fileInputRef.current.value = "";
                            }}
                            disabled={isUploading || isSending}
                            className="hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-50"
                            aria-label="Remove uploaded file"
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
                        onChange={handleFileChange}
                        className="hidden"
                        accept=".pdf,.csv,.xlsx,.xls,.txt,.md,application/pdf,text/csv,text/plain,text/markdown,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                    />

                    {/* Plus File Attach Button */}
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        title="Upload a PDF, CSV, or Excel file"
                        disabled={isUploading || isSending}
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
                        placeholder={displayFileName ? `Attached: ${displayFileName} — Ask anything...` : "Upload a file to ask about it..."}
                        className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                    />

                    <button
                        type="submit"
                        disabled={!input.trim() || !fileId || isUploading || isSending}
                        className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}

                        <span className="hidden sm:inline">
                            Send
                        </span>
                    </button>

                </form>

                {error && <p className="mt-2 text-center text-xs text-destructive" role="alert">{error}</p>}

            </div>

        </div>
    );
}
