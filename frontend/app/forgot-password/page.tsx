'use client'

import React from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { AuthForm } from '@/components/auth-form'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'

export default function ForgotPasswordPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#ffffff] text-[#071a3d] selection:bg-[#ffee8c] selection:text-[#071a3d] dark:bg-[#070f1c] dark:text-[#ddd3d2] flex flex-col justify-between">
      <SiteHeader />

      <main className="relative z-10 mx-auto w-full max-w-[1200px] px-6 pt-28 pb-16">
        {/* Background glow effects */}
        <div className="pointer-events-none absolute left-1/2 top-20 -z-10 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#ffee8c]/40 via-[#fdf7d3] to-transparent blur-3xl dark:from-[#c78c06]/20 dark:via-[#22333b]/40" />

        <div className="mx-auto max-w-md">
          {/* Back button */}
          <Link
            href="/login"
            className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-[#071a3d]/70 hover:text-[#071a3d] dark:text-[#ddd3d2]/70 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Sign In</span>
          </Link>

          {/* Card Container */}
          <div className="rounded-3xl border border-[#ffee8c] bg-white p-6 sm:p-8 shadow-xl backdrop-blur-2xl dark:border-[#c78c06]/40 dark:bg-[#22333b]">
            <AuthForm mode="forgot-password" redirectOnSuccess />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
