'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { AuthForm } from '@/components/auth-form'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-navy selection:bg-teal selection:text-white dark:bg-slate-950 dark:text-slate-100 flex flex-col justify-between">
      <SiteHeader />

      <main className="relative z-10 mx-auto w-full max-w-[1200px] px-6 pt-28 pb-16">
        {/* Background glow effects */}
        <div className="pointer-events-none absolute left-1/2 top-20 -z-10 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-sky/30 via-teal/20 to-transparent blur-3xl dark:from-teal/20 dark:via-sky/10" />

        <div className="mx-auto max-w-md">
          {/* Back button */}
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-xs font-medium text-navy/70 hover:text-navy dark:text-slate-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Home</span>
          </Link>

          {/* Card Container */}
          <div className="rounded-3xl border border-white/40 bg-white/80 p-6 sm:p-8 shadow-xl backdrop-blur-2xl dark:border-white/15 dark:bg-slate-900/80">
            <AuthForm mode="login" redirectOnSuccess />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
