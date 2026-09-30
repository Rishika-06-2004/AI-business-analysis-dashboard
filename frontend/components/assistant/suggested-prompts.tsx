"use client";

import {
    AlertTriangle,
    BarChart3,
    DollarSign,
    Users,
} from "lucide-react";

interface SuggestedPromptsProps {
    onSelect?: (prompt: string) => void;
}

const prompts = [
    {
        icon: BarChart3,
        text: "Why did sales decrease this month?",
    },
    {
        icon: DollarSign,
        text: "Analyze my revenue performance.",
    },
    {
        icon: Users,
        text: "How are my customers performing?",
    },
    {
        icon: AlertTriangle,
        text: "Find unusual business trends.",
    },
];

export function SuggestedPrompts({
    onSelect,
}: SuggestedPromptsProps) {
    return (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {prompts.map((prompt) => {
                const Icon = prompt.icon;

                return (
                    <button
                        key={prompt.text}
                        type="button"
                        onClick={() => onSelect?.(prompt.text)}
                        className="flex items-center gap-3 rounded-xl border bg-background p-4 text-left transition hover:bg-muted"
                    >
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <Icon className="h-4 w-4 text-primary" />
                        </div>

                        <span className="text-sm font-medium">
                            {prompt.text}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
