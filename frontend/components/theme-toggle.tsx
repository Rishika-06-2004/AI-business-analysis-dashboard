'use client'

import { useTheme } from './theme-provider'
import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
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
      className="relative flex size-9 items-center justify-center rounded-full border border-navy/15 bg-white/70 text-navy transition-all hover:bg-navy hover:text-white dark:border-white/20 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-teal dark:hover:text-white shadow-xs focus-visible:outline-none"
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      aria-label="Toggle theme"
    >
      {theme === 'light' ? (
        <Moon className="size-4 transition-transform duration-300 hover:rotate-12" />
      ) : (
        <Sun className="size-4 text-amber-300 transition-transform duration-300 hover:rotate-45" />
      )}
    </button>
  )
}
