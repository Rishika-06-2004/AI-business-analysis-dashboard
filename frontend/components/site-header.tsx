'use client'

import { useEffect, useState } from 'react'
import { ChevronDown, LogOut, Menu, UserCheck, X } from 'lucide-react'
import { useAuth } from './auth-provider'
import { ThemeToggle } from './theme-toggle'

const primaryNav = [
  { label: 'Home', href: '/#home' },
  { label: 'About', href: '/#about' },
  { label: 'Connection', href: '/#connection' },
  { label: 'Dashboard', href: '/#dashboard' },
  { label: 'About us', href: '/#about-us' },
]

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const { user, openAuthModal, logout } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const utilityNav = [
    {
      label: 'Login',
      action: () => openAuthModal('login'),
    },
    {
      label: 'Sign Up',
      action: () => openAuthModal('signup'),
    },
    { label: 'Product', href: '/#pricing' },
    { label: 'Pricing', href: '/#pricing' },
    { label: 'Learn', href: '/#about' },
  ]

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
                  {item.action ? (
                    <button
                      type="button"
                      onClick={item.action}
                      className="inline-flex items-center gap-1 transition-colors hover:text-white"
                    >
                      {item.label}
                    </button>
                  ) : (
                    <a
                      href={item.href}
                      className="inline-flex items-center gap-1 transition-colors hover:text-white"
                    >
                      {item.label}
                      {item.label === 'Product' || item.label === 'Learn' ? (
                        <ChevronDown className="size-3 opacity-60" aria-hidden="true" />
                      ) : null}
                    </a>
                  )}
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
          <a href="/#home" className="flex items-center gap-3">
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

            {user ? (
              /* User Profile Avatar Dropdown */
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 rounded-full border border-navy/15 bg-white/80 px-3 py-1.5 text-xs font-medium text-navy shadow-xs transition-all hover:border-teal dark:border-white/20 dark:bg-slate-800/80 dark:text-white"
                >
                  <div className="grid size-6 place-items-center rounded-full bg-teal text-[11px] font-bold text-white dark:bg-sky dark:text-slate-950">
                    {user.firstName[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden sm:inline max-w-[100px] truncate">
                    {user.firstName}
                  </span>
                  <ChevronDown className="size-3 text-navy/60 dark:text-slate-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-navy/10 bg-white/95 p-3 shadow-xl backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/95 z-50">
                    <div className="border-b border-navy/10 pb-2 mb-2 dark:border-white/10">
                      <p className="text-xs font-semibold text-navy dark:text-white truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-[11px] text-navy/60 dark:text-slate-400 truncate">
                        {user.email}
                      </p>
                      <p className="mt-1 text-[10px] text-teal dark:text-sky font-medium">
                        Gender: {user.gender}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        logout()
                        setUserDropdownOpen(false)
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 transition-colors"
                    >
                      <LogOut className="size-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Sign In / Sign Up Buttons */
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('login')}
                  className="hidden text-sm font-medium text-navy/70 dark:text-slate-300 transition-colors hover:text-navy dark:hover:text-white lg:inline"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="hidden rounded-full border border-navy/20 dark:border-white/20 px-4 py-2 text-sm font-medium text-navy dark:text-slate-200 transition-all hover:border-teal hover:text-teal dark:hover:text-white sm:inline-flex"
                >
                  Sign Up
                </button>
              </>
            )}

            <a
              href="/#connection"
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

      {/* Mobile Menu */}
      {open ? (
        <div className="border-b border-navy/10 bg-white/95 backdrop-blur-2xl shadow-xl md:hidden dark:bg-slate-950/95 dark:border-white/10">
          <div className="mx-auto max-w-[1200px] px-6 py-6">
            <ul className="grid gap-1">
              {primaryNav.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-navy dark:text-slate-200 hover:bg-sky/20 dark:hover:bg-slate-800"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-navy/10 dark:border-white/10 pt-4">
              <div className="flex flex-col gap-2">
                {!user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        openAuthModal('login')
                      }}
                      className="w-full rounded-xl border border-navy/20 dark:border-white/20 py-2.5 text-sm font-medium text-navy dark:text-white"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        openAuthModal('signup')
                      }}
                      className="w-full rounded-xl bg-navy dark:bg-teal dark:text-slate-950 py-2.5 text-sm font-medium text-white"
                    >
                      Sign Up
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      logout()
                      setOpen(false)
                    }}
                    className="w-full rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-sm font-medium text-red-600 dark:text-red-400"
                  >
                    Sign Out ({user.firstName})
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}

