'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, Menu, X } from 'lucide-react'

const primaryNav = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Connection', href: '#connection' },
  { label: 'Dashboard', href: '#dashboard' },
  { label: 'About us', href: '#about-us' },
]

const utilityNav = [
  { label: 'Login', href: '#login' },
  { label: 'User', href: '#user' },
  { label: 'Product', href: '#product' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Learn', href: '#learn' },
]

import { ThemeToggle } from './theme-toggle'

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* utility bar */}
      <div className="hidden bg-navy text-[13px] text-white/80 dark:bg-slate-950 dark:border-b dark:border-white/10 lg:block">
        <div className="mx-auto flex h-10 max-w-[1200px] items-center justify-between px-6">
          <p className="font-mono text-[11px] tracking-[0.22em] uppercase text-white/55">
            Lumen Intelligence · file to insight
          </p>
          <nav aria-label="Secondary">
            <ul className="flex items-center gap-7">
              {utilityNav.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="inline-flex items-center gap-1 transition-colors hover:text-white"
                  >
                    {item.label}
                    {item.label === 'Product' || item.label === 'Learn' ? (
                      <ChevronDown className="size-3 opacity-60" aria-hidden="true" />
                    ) : null}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* main bar */}
      <div
        className={`transition-all duration-500 ${
          scrolled
            ? 'border-b border-navy/15 bg-white/85 dark:bg-slate-900/90 dark:border-white/15 backdrop-blur-2xl shadow-md'
            : 'border-b border-navy/10 bg-white/65 dark:bg-slate-900/70 dark:border-white/10 backdrop-blur-xl shadow-sm'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
          <a href="#home" className="flex items-center gap-3">
            <span className="relative grid size-8 place-items-center rounded-md bg-navy dark:bg-teal">
              <span className="block h-3 w-[2px] bg-sky dark:bg-slate-950" />
              <span className="absolute bottom-[9px] left-[9px] block h-[6px] w-[2px] bg-teal dark:bg-white" />
              <span className="absolute right-[9px] bottom-[9px] block h-[9px] w-[2px] bg-white/70 dark:bg-slate-950" />
            </span>
            <span className="font-serif text-[22px] leading-none text-navy dark:text-white">Lumen</span>
          </a>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {primaryNav.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="rounded-full px-4 py-2 text-sm text-navy/70 dark:text-slate-300 transition-colors hover:bg-sky/40 dark:hover:bg-slate-800 dark:hover:text-white hover:text-navy"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <a
              href="#login"
              className="hidden text-sm text-navy/70 dark:text-slate-300 transition-colors hover:text-navy dark:hover:text-white lg:inline"
            >
              Sign in
            </a>
            <a
              href="#connection"
              className="hidden rounded-full bg-navy dark:bg-teal dark:text-slate-950 dark:hover:bg-sky px-5 py-2.5 text-sm font-medium text-white transition-all hover:bg-teal sm:inline-flex shadow-sm"
            >
              Upload a file
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="grid size-10 place-items-center rounded-full border border-navy/15 dark:border-white/20 text-navy dark:text-slate-200 md:hidden"
              aria-expanded={open}
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </div>

      {open ? (
        <div className="border-b border-navy/10 bg-white/95 backdrop-blur-2xl shadow-xl md:hidden">
          <div className="mx-auto max-w-[1200px] px-6 py-6">
            <ul className="grid gap-1">
              {primaryNav.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-navy hover:bg-sky/20"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-navy/10 pt-4">
              <ul className="grid grid-cols-2 gap-1">
                {utilityNav.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-navy/65 hover:text-navy"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}
