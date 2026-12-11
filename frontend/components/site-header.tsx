'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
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
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false)
      }
    }
    if (userDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [userDropdownOpen])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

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
          <Link href="/#home" className="flex items-center gap-3 shrink-0">
            <span className="relative grid size-8 place-items-center rounded-md bg-[#071a3d] dark:bg-[#c78c06]">
              <span className="block h-3 w-[2px] bg-[#ffee8c] dark:bg-black" />
              <span className="absolute bottom-[9px] left-[9px] block h-[6px] w-[2px] bg-[#ffee8c] dark:bg-white" />
              <span className="absolute right-[9px] bottom-[9px] block h-[9px] w-[2px] bg-white/70 dark:bg-black" />
            </span>
            <span className="font-serif text-[22px] leading-none text-[#071a3d] dark:text-[#ddd3d2] font-bold">InsightFlow</span>
          </Link>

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
              <div className="relative" ref={dropdownRef}>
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
                  className="hidden h-10 whitespace-nowrap rounded-full border border-[#071a3d]/30 dark:border-[#c78c06]/50 px-3.5 lg:px-4 text-xs lg:text-sm font-medium text-[#071a3d] dark:text-[#ddd3d2] transition-all hover:bg-[#ffee8c] hover:text-[#071a3d] dark:hover:bg-[#c78c06] dark:hover:text-black sm:inline-flex items-center justify-center shrink-0"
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

            <Link
              href="/#connection"
              className="hidden h-10 whitespace-nowrap rounded-full bg-[#071a3d] dark:bg-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c] px-4 lg:px-5 text-xs lg:text-sm font-medium text-white transition-all hover:bg-[#c78c06] hover:text-black sm:inline-flex items-center justify-center shrink-0 shadow-sm"
            >
              Upload a file
            </Link>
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

      {/* Right Side Mobile Drawer (Sheet) */}
      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop Overlay - click outside to close */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-300"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          {/* Right Drawer Panel */}
          <div className="fixed inset-y-0 right-0 z-10 flex w-[280px] sm:w-[320px] flex-col justify-between border-l border-[#071a3d]/20 bg-white p-6 shadow-2xl transition-transform animate-in slide-in-from-right duration-300 dark:border-[#c78c06]/30 dark:bg-[#0c1421] dark:text-[#ddd3d2]">
            {/* Header & Nav */}
            <div className="space-y-6">
              {/* Drawer Top Bar */}
              <div className="flex items-center justify-between border-b border-[#071a3d]/10 pb-4 dark:border-[#c78c06]/20">
                <Link href="/#home" onClick={() => setOpen(false)} className="flex items-center gap-2">
                  <span className="relative grid size-7 place-items-center rounded-md bg-[#071a3d] dark:bg-[#c78c06]">
                    <span className="block h-2.5 w-[2px] bg-[#ffee8c] dark:bg-black" />
                    <span className="absolute bottom-[7px] left-[7px] block h-[5px] w-[2px] bg-[#ffee8c] dark:bg-white" />
                    <span className="absolute right-[7px] bottom-[7px] block h-[7px] w-[2px] bg-white/70 dark:bg-black" />
                  </span>
                  <span className="font-serif text-lg font-bold text-[#071a3d] dark:text-[#ddd3d2]">InsightFlow</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid size-8 place-items-center rounded-full text-[#071a3d] hover:bg-[#ffee8c]/50 dark:text-[#ddd3d2] dark:hover:bg-[#22333b]"
                  aria-label="Close menu"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav aria-label="Mobile Navigation">
                <ul className="grid gap-1">
                  {primaryNav.map((item) => (
                    <li key={item.label}>
                      <a
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="block rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#071a3d] transition-colors hover:bg-[#ffee8c] dark:text-[#ddd3d2] dark:hover:bg-[#22333b] dark:hover:text-[#c78c06]"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              {/* Upload a file mobile button */}
              <div className="pt-2">
                <Link
                  href="/#connection"
                  onClick={() => setOpen(false)}
                  className="flex h-10 w-full items-center justify-center rounded-xl bg-[#071a3d] text-xs font-bold text-white transition-all hover:bg-[#c78c06] hover:text-black dark:bg-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c]"
                >
                  Upload a file
                </Link>
              </div>
            </div>

            {/* Bottom Drawer Footer (Sign In / Sign Up or Sign Out) */}
            <div className="border-t border-[#071a3d]/15 pt-4 dark:border-[#c78c06]/20 space-y-3">
              {user ? (
                <>
                  <div className="rounded-xl border border-[#071a3d]/20 bg-[#fce992] p-3 text-xs font-bold text-[#071a3d] dark:border-[#c49102]/50 dark:bg-[#22333b] dark:text-[#c49102]">
                    <p className="truncate">
                      <span className="text-[#071a3d]/70 dark:text-[#c49102]/80 font-semibold">Member : </span>
                      {formatDisplayName(user.firstName, user.lastName)}
                    </p>
                    <p className="text-[11px] font-normal text-[#071a3d]/70 dark:text-zinc-400 truncate">
                      {user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout()
                      setOpen(false)
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-xs font-bold text-red-600 hover:bg-red-500/20 dark:text-red-400 dark:hover:bg-red-950/50 transition-colors"
                  >
                    <LogOut className="size-4" />
                    <span>Sign Out</span>
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      openAuthModal('login')
                    }}
                    className="w-full rounded-xl border border-[#071a3d]/30 py-2.5 text-xs font-bold text-[#071a3d] transition-all hover:bg-[#ffee8c] dark:border-[#c78c06]/50 dark:text-[#ddd3d2] dark:hover:bg-[#c78c06] dark:hover:text-black"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      openAuthModal('signup')
                    }}
                    className="w-full rounded-xl bg-[#071a3d] py-2.5 text-xs font-bold text-white transition-all hover:bg-[#c78c06] hover:text-black dark:bg-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c]"
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  )
}

