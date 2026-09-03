'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
  Users,
  Globe,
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
  const [country, setCountry] = useState('')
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
      if (!country) {
        setError('Please select your country.')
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
        country,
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
        <div className="mx-auto mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#071a3d]/20 bg-[#ffee8c]/40 px-3.5 py-1 text-xs font-bold text-[#071a3d] dark:border-[#c78c06]/40 dark:bg-[#c78c06]/20 dark:text-[#c78c06]">
          <span>{mode === 'signup' ? 'Join Lumen Intelligence' : 'Welcome Back'}</span>
        </div>
        <h2 className="font-serif text-2xl font-bold tracking-tight text-[#071a3d] sm:text-3xl dark:text-[#ddd3d2]">
          {mode === 'signup' ? 'Create your account' : 'Sign in to your account'}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-[#071a3d]/70 dark:text-[#ddd3d2]/80">
          {mode === 'signup'
            ? 'Get instant access to AI business intelligence & deep insights'
            : 'Enter your credentials to access your dashboards and analytics'}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      {onSwitchMode && (
        <div className="mb-5 flex rounded-xl border border-[#071a3d]/15 bg-[#fdf7d3] p-1 dark:border-[#c78c06]/30 dark:bg-[#22333b]">
          <button
            type="button"
            onClick={() => onSwitchMode('login')}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
              mode === 'login'
                ? 'bg-[#071a3d] text-white shadow-sm dark:bg-[#c78c06] dark:text-black font-bold'
                : 'text-[#071a3d]/70 hover:text-[#071a3d] dark:text-[#ddd3d2]/70 dark:hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('signup')}
            className={`flex-1 rounded-lg py-2 text-xs font-bold transition-all ${
              mode === 'signup'
                ? 'bg-[#071a3d] text-white shadow-sm dark:bg-[#c78c06] dark:text-black font-bold'
                : 'text-[#071a3d]/70 hover:text-[#071a3d] dark:text-[#ddd3d2]/70 dark:hover:text-white'
            }`}
          >
            Sign Up
          </button>
        </div>
      )}

      {/* Alert Messages */}
      {error && (
        <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-700 dark:text-red-300 font-medium">
          <AlertCircle className="size-4 shrink-0 text-red-500" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-4 flex items-center gap-2.5 rounded-lg border border-[#ffee8c] bg-[#ffee8c]/40 p-3 text-xs text-[#071a3d] dark:border-[#c78c06]/50 dark:bg-[#c78c06]/20 dark:text-[#c78c06] font-bold">
          <CheckCircle2 className="size-4 shrink-0 text-[#071a3d] dark:text-[#c78c06]" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === 'signup' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {/* First Name */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                First Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                  className="w-full rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-3 py-2.5 text-sm font-bold text-[#071a3d] placeholder:font-normal placeholder:text-[#071a3d]/40 focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:text-[#ffee8c] dark:placeholder:text-[#ddd3d2]/40 dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"
                />
              </div>
            </div>

            {/* Last Name */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                Last Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Doe"
                  className="w-full rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-3 py-2.5 text-sm font-bold text-[#071a3d] placeholder:font-normal placeholder:text-[#071a3d]/40 focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:text-[#ffee8c] dark:placeholder:text-[#ddd3d2]/40 dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"
                />
              </div>
            </div>
          </div>
        )}

        {/* Email Field (Both modes) */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
            Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-3 py-2.5 text-sm font-bold text-[#071a3d] placeholder:font-normal placeholder:text-[#071a3d]/40 focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:text-[#ffee8c] dark:placeholder:text-[#ddd3d2]/40 dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"
            />
          </div>
        </div>

        {/* Gender & Country Fields (Sign Up mode) */}
        {mode === 'signup' && (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {/* Gender */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                Gender <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                <select
                  required
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-8 py-2.5 text-sm font-bold text-[#071a3d] focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:text-[#ffee8c] dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"
                >
                  <option value="" disabled className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Select gender
                  </option>
                  <option value="Male" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Male
                  </option>
                  <option value="Female" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Female
                  </option>
                  <option value="Non-binary / Other" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Non-binary / Other
                  </option>
                  <option value="Prefer not to say" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Prefer not to say
                  </option>
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50 text-xs">
                  ▼
                </div>
              </div>
            </div>

            {/* Country */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                Country <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                <select
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-8 py-2.5 text-sm font-bold text-[#071a3d] focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:text-[#ffee8c] dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"
                >
                  <option value="" disabled className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Select country
                  </option>
                  <option value="United States" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    United States
                  </option>
                  <option value="India" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    India
                  </option>
                  <option value="United Kingdom" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    United Kingdom
                  </option>
                  <option value="Canada" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Canada
                  </option>
                  <option value="Australia" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Australia
                  </option>
                  <option value="Germany" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Germany
                  </option>
                  <option value="France" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    France
                  </option>
                  <option value="Japan" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Japan
                  </option>
                  <option value="Brazil" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Brazil
                  </option>
                  <option value="Singapore" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Singapore
                  </option>
                  <option value="United Arab Emirates" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    United Arab Emirates
                  </option>
                  <option value="Other" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#ffee8c]">
                    Other
                  </option>
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50 text-xs">
                  ▼
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Password Field (Both modes) */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
              Password <span className="text-red-500">*</span>
            </label>
            {mode === 'login' && (
              <a
                href="#forgot-password"
                onClick={(e) => {
                  e.preventDefault()
                  alert('Password reset instructions will be sent to your email.')
                }}
                className="text-[11px] font-bold text-[#071a3d] hover:underline dark:text-[#c78c06]"
              >
                Forgot password?
              </a>
            )}
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-10 py-2.5 text-sm font-bold text-[#071a3d] placeholder:font-normal placeholder:text-[#071a3d]/40 focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:text-[#ffee8c] dark:placeholder:text-[#ddd3d2]/40 dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#071a3d]/50 hover:text-[#071a3d] dark:text-[#ddd3d2]/50 dark:hover:text-white"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
        </div>

        {/* Confirm Password Field (Sign Up mode) */}
        {mode === 'signup' && (
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-10 py-2.5 text-sm font-bold text-[#071a3d] placeholder:font-normal placeholder:text-[#071a3d]/40 focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:text-[#ffee8c] dark:placeholder:text-[#ddd3d2]/40 dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#071a3d]/50 hover:text-[#071a3d] dark:text-[#ddd3d2]/50 dark:hover:text-white"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {confirmPassword && password !== confirmPassword && (
              <p className="mt-1 text-[11px] font-semibold text-red-500">Passwords do not match.</p>
            )}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="group relative mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#071a3d] text-white hover:bg-[#ffee8c] hover:text-[#071a3d] dark:bg-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c] px-5 py-3 text-sm font-bold shadow-md transition-all disabled:opacity-50"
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
      <div className="mt-5 text-center text-xs text-[#071a3d]/70 dark:text-[#ddd3d2]/80">
        {mode === 'signup' ? (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => (onSwitchMode ? onSwitchMode('login') : router.push('/login'))}
              className="font-bold text-[#071a3d] underline hover:text-[#c78c06] dark:text-[#c78c06] dark:hover:text-[#ffee8c]"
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
              className="font-bold text-[#071a3d] underline hover:text-[#c78c06] dark:text-[#c78c06] dark:hover:text-[#ffee8c]"
            >
              Sign Up
            </button>
          </>
        )}
      </div>
    </div>
  )
}
