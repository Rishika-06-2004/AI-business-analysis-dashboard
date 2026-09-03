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
  { label: 'Pricing', href: '/#pricing' },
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

  const formatDisplayName = (firstName: string, lastName?: string) => {
    let f = firstName ? firstName.trim().charAt(0).toUpperCase() + firstName.trim().slice(1) : ''
    let l = lastName && lastName !== 'Member' ? lastName.trim().charAt(0).toUpperCase() + lastName.trim().slice(1) : ''
    if (f.toLowerCase() === 'rishikabhowmick') {
      f = 'Rishika'
      l = 'Bhowmick'
    }
    return `${f}${l ? ' ' + l : ''}`
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* main bar */}
      <div
        className={`transition-all duration-500 ${
          scrolled
            ? 'border-b-2 border-[#071a3d] bg-white/95 dark:bg-black/95 dark:border-[#c78c06] backdrop-blur-2xl shadow-md'
            : 'border-b-2 border-[#071a3d] bg-white/80 dark:bg-black/80 dark:border-[#c78c06] backdrop-blur-xl shadow-sm'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <a href="/#home" className="flex items-center gap-3 shrink-0">
            <span className="relative grid size-8 place-items-center rounded-md bg-[#071a3d] dark:bg-[#c78c06]">
              <span className="block h-3 w-[2px] bg-[#ffee8c] dark:bg-black" />
              <span className="absolute bottom-[9px] left-[9px] block h-[6px] w-[2px] bg-[#ffee8c] dark:bg-white" />
              <span className="absolute right-[9px] bottom-[9px] block h-[9px] w-[2px] bg-white/70 dark:bg-black" />
            </span>
            <span className="font-serif text-[22px] leading-none text-[#071a3d] dark:text-[#ddd3d2] font-bold">Lumen</span>
          </a>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-0.5 sm:gap-1 lg:gap-1.5">
              {primaryNav.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="whitespace-nowrap rounded-full px-2.5 sm:px-3 lg:px-4 py-2 text-xs lg:text-sm font-medium text-[#071a3d]/80 dark:text-[#ddd3d2]/85 transition-colors hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#22333b] dark:hover:text-[#c78c06]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle />

            {user ? (
              /* User Profile Avatar Dropdown */
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 rounded-full border border-[#071a3d]/20 bg-[#fdf7d3] px-3 py-1.5 text-xs font-medium text-[#071a3d] shadow-xs transition-all hover:border-[#071a3d] dark:border-[#c78c06]/40 dark:bg-[#22333b] dark:text-[#ddd3d2]"
                >
                  <div className="grid size-6 place-items-center rounded-full bg-[#071a3d] text-[11px] font-bold text-[#ffee8c] dark:bg-[#c78c06] dark:text-black">
                    {user.firstName[0]?.toUpperCase() || 'U'}
                  </div>
                  <span className="hidden sm:inline max-w-[100px] truncate">
                    {user.firstName}
                  </span>
                  <ChevronDown className="size-3 text-[#071a3d]/60 dark:text-[#ddd3d2]/60" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 sm:w-72 rounded-2xl border-2 border-[#071a3d] bg-[#fce992] p-4 shadow-2xl backdrop-blur-xl dark:border-2 dark:border-[#c49102] dark:bg-[#22333b] z-50">
                    <div className="space-y-1.5 border-b border-[#071a3d]/20 pb-3 mb-3 dark:border-[#c49102]/40">
                      <p className="text-xs font-bold text-[#071a3d] dark:text-[#c49102]">
                        <span className="text-[#071a3d]/80 dark:text-[#c49102]/80 font-semibold">Member : </span>
                        {formatDisplayName(user.firstName, user.lastName)}
                      </p>
                      <p className="text-xs font-medium text-[#071a3d]/80 dark:text-zinc-300 truncate">
                        {user.email}
                      </p>
                      <p className="text-xs font-bold text-[#071a3d] dark:text-[#c49102]">
                        <span className="text-[#071a3d]/80 dark:text-[#c49102]/80 font-semibold">Gender : </span>
                        {user.gender}
                      </p>
                      <p className="text-xs font-bold text-[#071a3d] dark:text-[#c49102]">
                        <span className="text-[#071a3d]/80 dark:text-[#c49102]/80 font-semibold">Country : </span>
                        {user.country || 'India'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        logout()
                        setUserDropdownOpen(false)
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-500/10 dark:text-red-400 dark:hover:bg-red-950/50 transition-colors"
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
                  className="hidden whitespace-nowrap text-xs lg:text-sm font-medium text-[#071a3d] dark:text-[#ddd3d2] transition-colors hover:text-[#c78c06] dark:hover:text-[#c78c06] lg:inline shrink-0"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup')}
                  className="hidden h-10 whitespace-nowrap rounded-full border border-[#071a3d]/30 dark:border-[#c78c06]/50 px-3.5 lg:px-4 text-xs lg:text-sm font-medium text-[#071a3d] dark:text-[#ddd3d2] transition-all hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#c78c06] dark:hover:text-black sm:inline-flex items-center justify-center shrink-0"
                >
                  Sign Up
                </button>
              </>
            )}

            <a
              href="/#connection"
              className="hidden h-10 whitespace-nowrap rounded-full bg-[#071a3d] dark:bg-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c] px-4 lg:px-5 text-xs lg:text-sm font-medium text-white transition-all hover:bg-[#c78c06] hover:text-black sm:inline-flex items-center justify-center shrink-0 shadow-sm"
            >
              Upload a file
            </a>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="grid size-10 place-items-center rounded-full border border-[#071a3d]/20 dark:border-[#c78c06]/40 text-[#071a3d] dark:text-[#ddd3d2] md:hidden"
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
        <div className="border-b border-[#071a3d]/15 bg-white/95 backdrop-blur-2xl shadow-xl md:hidden dark:bg-black/95 dark:border-[#c78c06]/30">
          <div className="mx-auto max-w-[1200px] px-6 py-6">
            <ul className="grid gap-1">
              {primaryNav.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-[#071a3d] dark:text-[#ddd3d2] hover:bg-[#ffee8c]/40 dark:hover:bg-[#22333b]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-[#071a3d]/10 dark:border-[#c78c06]/20 pt-4">
              <div className="flex flex-col gap-2">
                {!user ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        openAuthModal('login')
                      }}
                      className="w-full rounded-xl border border-[#071a3d]/30 dark:border-[#c78c06]/50 py-2.5 text-sm font-medium text-[#071a3d] dark:text-[#ddd3d2]"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        openAuthModal('signup')
                      }}
                      className="w-full rounded-xl bg-[#071a3d] dark:bg-[#c78c06] dark:text-black py-2.5 text-sm font-medium text-white"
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

