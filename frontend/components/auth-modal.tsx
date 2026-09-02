'use client'

import React, { useEffect } from 'react'
import { X } from 'lucide-react'
import { AuthForm } from './auth-form'
import { useAuth } from './auth-provider'

export function AuthModal() {
  const { authModalOpen, authModalTab, closeAuthModal, setAuthModalTab } = useAuth()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && authModalOpen) {
        closeAuthModal()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [authModalOpen, closeAuthModal])

  if (!authModalOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-navy/60 dark:bg-slate-950/80 backdrop-blur-md transition-opacity animate-in fade-in duration-200"
        onClick={closeAuthModal}
      />

      {/* Modal Dialog */}
      <div className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-white/40 bg-white/90 p-6 sm:p-8 shadow-2xl backdrop-blur-2xl dark:border-white/15 dark:bg-slate-950/90 animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute right-4 top-4 grid size-8 place-items-center rounded-full border border-navy/15 text-navy/70 hover:bg-navy/10 hover:text-navy dark:border-white/15 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white transition-colors"
          aria-label="Close auth dialog"
        >
          <X className="size-4" />
        </button>

        {/* Auth Form */}
        <AuthForm
          mode={authModalTab}
          onSwitchMode={(newMode) => setAuthModalTab(newMode)}
          onSuccess={closeAuthModal}
        />
      </div>
    </div>
  )
}
