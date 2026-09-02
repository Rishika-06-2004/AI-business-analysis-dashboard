'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
  User,
  Users,
  AlertCircle,
  Loader2,
  ArrowRight,
} from 'lucide-react'
import { useAuth } from './auth-provider'

interface AuthFormProps {
  mode: 'login' | 'signup'
  onSwitchMode?: (mode: 'login' | 'signup') => void
  onSuccess?: () => void
  redirectOnSuccess?: boolean
}

export function AuthForm({
  mode,
  onSwitchMode,
  onSuccess,
  redirectOnSuccess = false,
}: AuthFormProps) {
  const router = useRouter()
  const { login, signup, closeAuthModal } = useAuth()

  // Form fields state
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [gender, setGender] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // UI state
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccessMsg(null)

    if (mode === 'signup') {
      if (!firstName.trim()) {
        setError('Please enter your first name.')
        return
      }
      if (!lastName.trim()) {
        setError('Please enter your last name.')
        return
      }
      if (!email || !email.includes('@')) {
        setError('Please enter a valid email address.')
        return
      }
      if (!gender) {
        setError('Please select your gender.')
        return
      }
      if (!password || password.length < 6) {
        setError('Password must be at least 6 characters long.')
        return
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.')
        return
      }

      setLoading(true)
      const res = await signup({
        firstName,
        lastName,
        email,
        gender,
        password,
      })
      setLoading(false)

      if (res.success) {
        setSuccessMsg('Account created successfully! Welcome to Lumen Intelligence.')
        setTimeout(() => {
          if (onSuccess) onSuccess()
          closeAuthModal()
          if (redirectOnSuccess) {
            router.push('/')
          }
        }, 1200)
      } else {
        setError(res.error || 'Failed to create account.')
      }
    } else {
      // Login mode
      if (!email || !email.includes('@')) {
        setError('Please enter a valid email address.')
        return
      }
      if (!password) {
        setError('Please enter your password.')
        return
      }

      setLoading(true)
      const res = await login(email, password)
      setLoading(false)

      if (res.success) {
        setSuccessMsg('Signed in successfully! Welcome back.')
        setTimeout(() => {
          if (onSuccess) onSuccess()
          closeAuthModal()
          if (redirectOnSuccess) {
            router.push('/')
          }
        }, 1000)
      } else {
        setError(res.error || 'Failed to sign in.')
      }
    }
  }

  return (
    <div className="w-full">
      {/* Header Badge */}
      <div className="mb-5 text-center">
        <div className="mx-auto mb-2.5 inline-flex items-center gap-2 rounded-full border border-navy/15 bg-sky/20 px-3 py-1 text-xs font-medium text-navy dark:border-white/20 dark:bg-slate-800/80 dark:text-sky">
          <Sparkles className="size-3.5 text-teal dark:text-sky" />
          <span>{mode === 'signup' ? 'Join Lumen Intelligence' : 'Welcome Back'}</span>
        </div>
        <h2 className="font-serif text-2xl font-semibold tracking-tight text-navy sm:text-3xl dark:text-white">
          {mode === 'signup' ? 'Create your account' : 'Sign in to your account'}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-navy/70 dark:text-slate-400">
          {mode === 'signup'
            ? 'Get instant access to AI business intelligence & deep insights'
            : 'Enter your credentials to access your dashboards and analytics'}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      {onSwitchMode && (
        <div className="mb-5 flex rounded-xl border border-navy/10 bg-navy/5 p-1 dark:border-white/10 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={() => onSwitchMode('login')}
            className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${
              mode === 'login'
                ? 'bg-white text-navy shadow-sm dark:bg-slate-800 dark:text-white font-semibold'
                : 'text-navy/60 hover:text-navy dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('signup')}
            className={`flex-1 rounded-lg py-2 text-xs font-medium transition-all ${
              mode === 'signup'
                ? 'bg-white text-navy shadow-sm dark:bg-slate-800 dark:text-white font-semibold'
                : 'text-navy/60 hover:text-navy dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            Sign Up
          </button>
        </div>
      )}

      {/* Alert Messages */}
      {error && (
        <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300">
          <AlertCircle className="size-4 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-teal/30 bg-teal/15 p-3 text-xs text-navy dark:text-teal-200">
          <CheckCircle2 className="size-4 shrink-0 text-teal dark:text-sky" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'signup' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {/* First Name */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-navy/80 dark:text-slate-300">
                First Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy/40 dark:text-slate-400" />
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  className="w-full rounded-xl border border-navy/15 bg-white/70 pl-9 pr-3 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal/20 transition-all dark:border-white/15 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky dark:focus:bg-slate-900 dark:focus:ring-sky/20"
                />
              </div>
            </div>

            {/* Last Name */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-navy/80 dark:text-slate-300">
                Last Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy/40 dark:text-slate-400" />
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  className="w-full rounded-xl border border-navy/15 bg-white/70 pl-9 pr-3 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal/20 transition-all dark:border-white/15 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky dark:focus:bg-slate-900 dark:focus:ring-sky/20"
                />
              </div>
            </div>
          </div>
        )}

        {/* Email Field (Both modes) */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-navy/80 dark:text-slate-300">
            Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy/40 dark:text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-navy/15 bg-white/70 pl-9 pr-3 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal/20 transition-all dark:border-white/15 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky dark:focus:bg-slate-900 dark:focus:ring-sky/20"
            />
          </div>
        </div>

        {/* Gender Field (Sign Up mode) */}
        {mode === 'signup' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-navy/80 dark:text-slate-300">
              Gender <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy/40 dark:text-slate-400" />
              <select
                required
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full appearance-none rounded-xl border border-navy/15 bg-white/70 pl-9 pr-8 py-2.5 text-sm text-navy focus:border-teal focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal/20 transition-all dark:border-white/15 dark:bg-slate-900/60 dark:text-white dark:focus:border-sky dark:focus:bg-slate-900 dark:focus:ring-sky/20"
              >
                <option value="" disabled className="dark:bg-slate-900">
                  Select gender
                </option>
                <option value="Male" className="dark:bg-slate-900">
                  Male
                </option>
                <option value="Female" className="dark:bg-slate-900">
                  Female
                </option>
                <option value="Non-binary / Other" className="dark:bg-slate-900">
                  Non-binary / Other
                </option>
                <option value="Prefer not to say" className="dark:bg-slate-900">
                  Prefer not to say
                </option>
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-navy/40 dark:text-slate-400 text-xs">
                ▼
              </div>
            </div>
          </div>
        )}

        {/* Password Field (Both modes) */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-medium text-navy/80 dark:text-slate-300">
              Password <span className="text-red-500">*</span>
            </label>
            {mode === 'login' && (
              <a
                href="#forgot-password"
                onClick={(e) => {
                  e.preventDefault()
                  alert('Password reset instructions will be sent to your email.')
                }}
                className="text-[11px] font-medium text-teal hover:underline dark:text-sky"
              >
                Forgot password?
              </a>
            )}
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy/40 dark:text-slate-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-navy/15 bg-white/70 pl-9 pr-10 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal/20 transition-all dark:border-white/15 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky dark:focus:bg-slate-900 dark:focus:ring-sky/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy dark:text-slate-400 dark:hover:text-slate-200"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {/* Confirm Password Field (Sign Up mode) */}
        {mode === 'signup' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-navy/80 dark:text-slate-300">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy/40 dark:text-slate-400" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-navy/15 bg-white/70 pl-9 pr-10 py-2.5 text-sm text-navy placeholder:text-navy/40 focus:border-teal focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal/20 transition-all dark:border-white/15 dark:bg-slate-900/60 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-sky dark:focus:bg-slate-900 dark:focus:ring-sky/20"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy dark:text-slate-400 dark:hover:text-slate-200"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="mt-1 text-[11px] text-red-500">Passwords do not match.</p>
            )}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="group relative mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-navy dark:bg-teal dark:text-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-teal dark:hover:bg-sky disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              <span>{mode === 'signup' ? 'Create Account' : 'Sign In'}</span>
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </>
          )}
        </button>
      </form>

      {/* Switcher Text Link */}
      <div className="mt-5 text-center text-xs text-navy/70 dark:text-slate-400">
        {mode === 'signup' ? (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => (onSwitchMode ? onSwitchMode('login') : router.push('/login'))}
              className="font-semibold text-navy underline hover:text-teal dark:text-white dark:hover:text-sky"
            >
              Sign In
            </button>
          </>
        ) : (
          <>
            Don't have an account yet?{' '}
            <button
              type="button"
              onClick={() => (onSwitchMode ? onSwitchMode('signup') : router.push('/signup'))}
              className="font-semibold text-navy underline hover:text-teal dark:text-white dark:hover:text-sky"
            >
              Sign Up
            </button>
          </>
        )}
      </div>
    </div>
  )
}
