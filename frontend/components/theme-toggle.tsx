'use client'

import { useTheme } from './theme-provider'
import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // Only render the real icon after mount to avoid a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="size-9 rounded-full border border-navy/15 bg-white/50 p-2 backdrop-blur-sm" />
    )
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="group relative flex size-9 items-center justify-center rounded-full border border-[#071a3d]/20 bg-white/70 text-[#071a3d] transition-all hover:bg-[#ffee8c] hover:text-[#071a3d] dark:border-[#c78c06]/40 dark:bg-slate-800/80 dark:text-[#ffee8c] dark:hover:bg-[#c78c06] dark:hover:text-black shadow-xs focus-visible:outline-none"
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      aria-label="Toggle theme"
    >
      {theme === 'light' ? (
        <Moon className="size-4 transition-transform duration-300 group-hover:rotate-12 group-hover:text-[#071a3d]" />
      ) : (
        <Sun className="size-4 text-amber-300 group-hover:text-black transition-transform duration-300 group-hover:rotate-45" />
      )}
    </button>
  )
}
