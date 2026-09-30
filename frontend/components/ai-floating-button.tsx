'use client'

import { Sparkles, Bot, MessageSquare } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'

export function AiFloatingButton() {
  const [hovered, setHovered] = useState(false)
  const pathname = usePathname()

  // Only render on the home page
  if (pathname !== '/') {
    return null
  }

  return (
    <div className="fixed bottom-7 right-7 z-50 flex items-center gap-3">
      {/* Tooltip on hover */}
      {hovered && (
        <div className="animate-fade-in hidden sm:flex items-center gap-2 rounded-xl bg-[#071a3d] text-white dark:bg-[#ffee8c] dark:text-black px-4 py-2.5 text-xs font-bold shadow-2xl border border-[#ffee8c]/60 dark:border-[#071a3d]/40 whitespace-nowrap">
          <Sparkles className="size-4 text-[#ffee8c] dark:text-[#071a3d] animate-spin" style={{ animationDuration: '3s' }} />
          <span>Ask AI Assistant</span>
        </div>
      )}

      {/* Floating Gemini-style AI Button */}
      <Link
        href="/assistant"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label="Open AI Assistant"
        className="group relative flex size-16 sm:size-18 items-center justify-center rounded-full bg-gradient-to-tr from-[#071a3d] via-[#122b5c] to-[#071a3d] text-[#ffee8c] dark:from-[#c78c06] dark:via-[#f5ba24] dark:to-[#ffee8c] dark:text-[#071a3d] shadow-2xl transition-all duration-300 hover:scale-115 active:scale-95 border-2 border-[#ffee8c] dark:border-[#071a3d] animate-bounce"
        style={{ animationDuration: '2.5s' }}
      >
        {/* Subtle Backdrop Glow */}
        <span className="absolute -inset-1.5 rounded-full bg-[#071a3d]/50 dark:bg-[#c78c06]/50 opacity-60 blur-md group-hover:opacity-90 transition duration-500 animate-pulse" />

        {/* Inner Circle Glow */}
        <span className="absolute inset-0 rounded-full bg-white/10 dark:bg-black/10 group-hover:bg-transparent transition" />

        {/* Icon */}
        <div className="relative z-10 flex items-center justify-center">
          <Sparkles className="size-8 sm:size-9 transition-transform duration-300 group-hover:rotate-45 group-hover:scale-125 drop-shadow-md text-[#ffee8c] dark:text-[#071a3d]" />
        </div>
      </Link>
    </div>
  )
}
