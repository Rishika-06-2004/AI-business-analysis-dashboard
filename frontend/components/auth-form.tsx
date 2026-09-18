'use client'

import {API_URL} from '@/lib/api'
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
  Building2,
  Briefcase,
  MapPin,
  Landmark,
  Building,
  Hash,
} from 'lucide-react'
import { useAuth } from './auth-provider'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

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
  const { login, signup, closeAuthModal, setAuthenticatedUser } = useAuth()

  // Personal details state
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [gender, setGender] = useState('')
  const [country, setCountry] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // Organization state
  const [inOrganization, setInOrganization] = useState<'yes' | 'no'>('no')
  const [orgName, setOrgName] = useState('')
  const [industry, setIndustry] = useState('')
  const [orgAddress, setOrgAddress] = useState('')
  const [orgCountry, setOrgCountry] = useState('')
  const [orgState, setOrgState] = useState('')
  const [orgCity, setOrgCity] = useState('')
  const [orgZipCode, setOrgZipCode] = useState('')

  // UI state
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const [otpStep, setOtpStep] = useState(false)
  const [otp, setOtp] = useState('')
  const [loginEmail, setLoginEmail] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()

    if (mode === 'signup') {
      // Validate Organization details if Yes selected
      if (inOrganization === 'yes') {
        if (!orgName.trim()) {
          setError('Please enter your organization name.')
          return
        }
        if (!industry) {
          setError('Please select your industry.')
          return
        }
        if (!orgAddress.trim()) {
          setError('Please enter your organization address.')
          return
        }
        if (!orgCountry) {
          setError('Please select your organization country.')
          return
        }
        if (!orgState.trim()) {
          setError('Please enter your organization state.')
          return
        }
        if (!orgCity.trim()) {
          setError('Please enter your organization city.')
          return
        }
        if (!orgZipCode.trim()) {
          setError('Please enter your organization zip code.')
          return
        }
      }

      // Validate Personal details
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
        inOrganization,
        ...(inOrganization === 'yes'
          ? {
              organizationName: orgName,
              industry,
              orgAddress,
              orgCountry,
              orgState,
              orgCity,
              orgZipCode,
            }
          : {}),
      })
      setLoading(false)

      if (res.success) {
        setSuccessMsg('Account created successfully! Welcome to Lumen Intelligence.')
        setTimeout(() => {
          if (onSuccess) onSuccess()
          closeAuthModal()
          router.push('/full_dashboard')
        }, 1200)
      } else {
        setError(res.error || 'Failed to create account.')
      }
    } else {
  // Login mode - Step 1: Email + Password
  if (!email || !email.includes('@')) {
    setError('Please enter a valid email address.')
    return
  }

  if (!password) {
    setError('Please enter your password.')
    return
  }

  setLoading(true)

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        password,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      setError(data.detail || 'Invalid email or password.')
      setLoading(false)
      return
    }

    setSuccessMsg('OTP sent successfully to your email.')
    setError(null)

    setLoginEmail(email)
    setOtpStep(true)

  } catch (error) {
    console.error('Login error:', error)
    setError('Unable to connect to the backend. Please try again.')
  }

  setLoading(false)
}
  }

    

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      setError('Please enter the 6-digit OTP.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`${API_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: loginEmail,
          otp,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.detail || 'Invalid or expired OTP.')
        setLoading(false)
        return
      }

      setSuccessMsg('Login successful!')
      setAuthenticatedUser({
        firstName: data.email.split('@')[0].split(/[._-]/)[0],
        lastName: data.email.split('@')[0].split(/[._-]/)[1] || '',
        email: data.email,
        gender: 'Female',
        country: 'India',
      })


    router.push('/full_dashboard')

    } catch (error) {
      console.error('OTP verification error:', error)
      setError('Unable to connect to the backend. Please try again.')
    }

    setLoading(false)
  }

  // Input styles:
  // Input styles: Light mode kept as font-bold text-[#071a3d], Dark mode updated to dark:font-normal and one shade lighter yellow (#fff7b8)
  const inputClass =
    "w-full rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-3 py-2.5 text-sm font-bold text-[#071a3d] placeholder:font-normal placeholder:italic placeholder:text-[#071a3d]/30 focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:font-normal dark:text-[#fff7b8] dark:placeholder:font-normal dark:placeholder:italic dark:placeholder:text-[#ddd3d2]/30 dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"

  const inputClassWithRightIcon =
    "w-full rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-10 py-2.5 text-sm font-bold text-[#071a3d] placeholder:font-normal placeholder:italic placeholder:text-[#071a3d]/30 focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:font-normal dark:text-[#fff7b8] dark:placeholder:font-normal dark:placeholder:italic dark:placeholder:text-[#ddd3d2]/30 dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"

  const inputOrgClass =
    "w-full rounded-xl border border-[#071a3d]/20 bg-white/70 focus:bg-white pl-9 pr-3 py-2 text-sm font-bold text-[#071a3d] placeholder:font-normal placeholder:italic placeholder:text-[#071a3d]/30 focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-black/30 dark:focus:bg-black/40 dark:font-normal dark:text-[#fff7b8] dark:placeholder:font-normal dark:placeholder:italic dark:placeholder:text-[#ddd3d2]/30 dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"

  const selectClass =
    "w-full appearance-none rounded-xl border border-[#071a3d]/20 bg-white/70 focus:bg-white pl-9 pr-8 py-2.5 text-sm font-bold text-[#071a3d] focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-black/30 dark:focus:bg-black/40 dark:font-normal dark:text-[#fff7b8] dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"

  const selectSmallClass =
    "w-full appearance-none rounded-xl border border-[#071a3d]/20 bg-white/70 focus:bg-white pl-9 pr-8 py-2 text-sm font-bold text-[#071a3d] focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-black/30 dark:focus:bg-black/40 dark:font-normal dark:text-[#fff7b8] dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"

  const selectPersonalClass =
    "w-full appearance-none rounded-xl border border-[#071a3d]/20 bg-transparent focus:bg-transparent pl-9 pr-8 py-2.5 text-sm font-bold text-[#071a3d] focus:border-[#071a3d] focus:outline-none focus:ring-2 focus:ring-[#ffee8c] transition-all dark:border-[#c78c06]/40 dark:bg-transparent dark:focus:bg-transparent dark:font-normal dark:text-[#fff7b8] dark:focus:border-[#c78c06] dark:focus:ring-[#c78c06]/30"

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

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'signup' && (
          <>
            {/* DIV 1: Organization Details Section */}
            <div className="rounded-2xl border border-[#071a3d]/15 bg-[#fdf7d3]/50 p-4 transition-all dark:border-[#c78c06]/30 dark:bg-[#1a2830]">
              <div className="mb-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#071a3d]/70 dark:text-[#c78c06]">
                  Organization Information
                </label>
                <p className="mt-0.5 text-xs text-[#071a3d]/70 dark:text-[#ddd3d2]/80 font-medium">
                  Are you in any organization?
                </p>
              </div>

              {/* Shadcn Radio Group for Yes / No */}
              <RadioGroup
                value={inOrganization}
                onValueChange={(val) => setInOrganization(val as 'yes' | 'no')}
                className="grid grid-cols-2 gap-3"
              >
                {/* Option Yes */}
                <label
                  htmlFor="org-yes"
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition-all ${
                    inOrganization === 'yes'
                      ? 'border-[#071a3d] bg-white text-[#071a3d] shadow-sm dark:border-[#c78c06] dark:bg-[#22333b] dark:text-[#fff7b8] dark:font-normal font-bold'
                      : 'border-[#071a3d]/15 bg-transparent text-[#071a3d]/70 hover:border-[#071a3d]/30 dark:border-[#c78c06]/20 dark:text-[#ddd3d2]/70 dark:hover:border-[#c78c06]/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Building2 className="size-4 text-[#071a3d] dark:text-[#c78c06]" />
                    <span className="text-xs">Yes</span>
                  </div>
                  <RadioGroupItem value="yes" id="org-yes" />
                </label>

                {/* Option No */}
                <label
                  htmlFor="org-no"
                  className={`flex cursor-pointer items-center justify-between rounded-xl border p-3 transition-all ${
                    inOrganization === 'no'
                      ? 'border-[#071a3d] bg-white text-[#071a3d] shadow-sm dark:border-[#c78c06] dark:bg-[#22333b] dark:text-[#fff7b8] dark:font-normal font-bold'
                      : 'border-[#071a3d]/15 bg-transparent text-[#071a3d]/70 hover:border-[#071a3d]/30 dark:border-[#c78c06]/20 dark:text-[#ddd3d2]/70 dark:hover:border-[#c78c06]/40'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <User className="size-4 text-[#071a3d] dark:text-[#c78c06]" />
                    <span className="text-xs">No</span>
                  </div>
                  <RadioGroupItem value="no" id="org-no" />
                </label>
              </RadioGroup>

              {/* Hiding Portion (Conditional inputs if user selects Yes) */}
              {inOrganization === 'yes' && (
                <div className="mt-4 space-y-3.5 border-t border-[#071a3d]/10 pt-3.5 animate-in fade-in slide-in-from-top-2 duration-300 dark:border-[#c78c06]/20">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {/* Organization Name */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                        Organization Name <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                        <input
                          type="text"
                          required={inOrganization === 'yes'}
                          value={orgName}
                          onChange={(e) => setOrgName(e.target.value)}
                          placeholder="e.g. Acme Corp"
                          className={inputOrgClass}
                        />
                      </div>
                    </div>

                    {/* Industry */}
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                        Industry <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <Briefcase className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                        <select
                          required={inOrganization === 'yes'}
                          value={industry}
                          onChange={(e) => setIndustry(e.target.value)}
                          className={selectClass}
                        >
                          <option value="" disabled className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Select industry
                          </option>
                          <option value="Technology & Software" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Technology & Software
                          </option>
                          <option value="Finance & Banking" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Finance & Banking
                          </option>
                          <option value="Healthcare & Life Sciences" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Healthcare & Life Sciences
                          </option>
                          <option value="Retail & E-commerce" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Retail & E-commerce
                          </option>
                          <option value="Manufacturing & Industrial" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Manufacturing & Industrial
                          </option>
                          <option value="Consulting & Professional Services" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Consulting & Professional Services
                          </option>
                          <option value="Education & Academic" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Education & Academic
                          </option>
                          <option value="Media & Entertainment" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Media & Entertainment
                          </option>
                          <option value="Non-Profit & Government" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Non-Profit & Government
                          </option>
                          <option value="Other" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                            Other
                          </option>
                        </select>
                        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50 text-xs">
                          ▼
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sub-section: Organization Address */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#071a3d]/80 dark:text-[#fff7b8]">
                      <MapPin className="size-3.5 text-[#071a3d] dark:text-[#c78c06]" />
                      <span>Organization Address</span>
                    </div>

                    {/* Street Address */}
                    <div>
                      <label className="mb-1 block text-[11px] font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                        Address <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                        <input
                          type="text"
                          required={inOrganization === 'yes'}
                          value={orgAddress}
                          onChange={(e) => setOrgAddress(e.target.value)}
                          placeholder="e.g. 123 Business St, Suite 400"
                          className={inputOrgClass}
                        />
                      </div>
                    </div>

                    {/* Address components grid: Country, State, City, Zip Code */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {/* Country */}
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                          Country <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Globe className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                          <select
                            required={inOrganization === 'yes'}
                            value={orgCountry}
                            onChange={(e) => setOrgCountry(e.target.value)}
                            className={selectSmallClass}
                          >
                            <option value="" disabled className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                              Select country
                            </option>
                            <option value="United States" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                              United States
                            </option>
                            <option value="India" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                              India
                            </option>
                            <option value="United Kingdom" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                              United Kingdom
                            </option>
                            <option value="Canada" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                              Canada
                            </option>
                            <option value="Australia" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                              Australia
                            </option>
                            <option value="Germany" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                              Germany
                            </option>
                            <option value="Singapore" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                              Singapore
                            </option>
                            <option value="Other" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                              Other
                            </option>
                          </select>
                          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50 text-xs">
                            ▼
                          </div>
                        </div>
                      </div>

                      {/* State */}
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                          State <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Landmark className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                          <input
                            type="text"
                            required={inOrganization === 'yes'}
                            value={orgState}
                            onChange={(e) => setOrgState(e.target.value)}
                            placeholder="e.g. California"
                            className={inputOrgClass}
                          />
                        </div>
                      </div>

                      {/* City */}
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                          City <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Building className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                          <input
                            type="text"
                            required={inOrganization === 'yes'}
                            value={orgCity}
                            onChange={(e) => setOrgCity(e.target.value)}
                            placeholder="e.g. San Francisco"
                            className={inputOrgClass}
                          />
                        </div>
                      </div>

                      {/* Zip Code */}
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                          Zip Code <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <Hash className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                          <input
                            type="text"
                            required={inOrganization === 'yes'}
                            value={orgZipCode}
                            onChange={(e) => setOrgZipCode(e.target.value)}
                            placeholder="e.g. 94105"
                            className={inputOrgClass}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* DIV 2: Personal Details Section */}
            <div className="rounded-2xl border border-[#071a3d]/15 bg-white p-4 shadow-sm transition-all dark:border-[#c78c06]/30 dark:bg-[#22333b]">
              <div className="mb-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#071a3d]/70 dark:text-[#c78c06]">
                  Personal Details
                </label>
              </div>

              <div className="space-y-3.5">
                {/* First & Last Name */}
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
                        placeholder="e.g. John"
                        className={inputClass}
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
                        placeholder="e.g. Doe"
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {/* Email Address */}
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
                      placeholder="e.g. name@company.com"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Gender & Country */}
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
                        className={selectPersonalClass}
                      >
                        <option value="" disabled className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Select gender
                        </option>
                        <option value="Male" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Male
                        </option>
                        <option value="Female" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Female
                        </option>
                        <option value="Non-binary / Other" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Non-binary / Other
                        </option>
                        <option value="Prefer not to say" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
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
                        className={selectPersonalClass}
                      >
                        <option value="" disabled className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Select country
                        </option>
                        <option value="United States" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          United States
                        </option>
                        <option value="India" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          India
                        </option>
                        <option value="United Kingdom" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          United Kingdom
                        </option>
                        <option value="Canada" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Canada
                        </option>
                        <option value="Australia" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Australia
                        </option>
                        <option value="Germany" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Germany
                        </option>
                        <option value="France" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          France
                        </option>
                        <option value="Japan" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Japan
                        </option>
                        <option value="Brazil" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Brazil
                        </option>
                        <option value="Singapore" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Singapore
                        </option>
                        <option value="United Arab Emirates" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          United Arab Emirates
                        </option>
                        <option value="Other" className="bg-white text-[#071a3d] font-normal dark:bg-[#071a3d] dark:text-[#fff7b8]">
                          Other
                        </option>
                      </select>
                      <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50 text-xs">
                        ▼
                      </div>
                    </div>
                  </div>
                </div>

                {/* Password Field */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
                      Password <span className="text-red-500">*</span>
                    </label>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className={inputClassWithRightIcon}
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

                {/* Confirm Password Field */}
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
                      className={inputClassWithRightIcon}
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
              </div>
            </div>
          </>
        )}

        {/* LOGIN MODE FIELDS */}
{mode === 'login' && (
  <>
    {!otpStep ? (
      <>
        {/* Email Field */}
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
              placeholder="e.g. name@company.com"
              className={inputClass}
            />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
              Password <span className="text-red-500">*</span>
            </label>

            <a
              href="#forgot-password"
              onClick={(e) => {
                e.preventDefault()
                alert('Password reset instructions will be sent to your email.')
              }}
              className="text-xs font-semibold text-[#071a3d] hover:underline dark:text-[#ddd3d2]"
            >
              Forgot password?
            </a>
          </div>

          <div className="relative">
            <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#071a3d]/50 dark:text-[#ddd3d2]/50" />

            <input
              type={showPassword ? 'text' : 'password'}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClassWithRightIcon}
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#071a3d]/50 hover:text-[#071a3d] dark:text-[#ddd3d2]/50 dark:hover:text-[#ddd3d2]"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>
      </>
    ) : (
      <>
        {/* OTP Field */}
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#071a3d] dark:text-[#ddd3d2]">
            Enter OTP <span className="text-red-500">*</span>
          </label>

          <p className="mb-3 text-xs text-[#071a3d]/70 dark:text-[#ddd3d2]/70">
            Enter the 6-digit OTP sent to{' '}
            <span className="font-semibold">{loginEmail}</span>.
          </p>

          <input
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter 6-digit OTP"
            className={inputClass}
          />
        </div>
      </>
    )}
  </>
)}

        {/* Submit Button */}
        <button
          type={mode === 'login' && otpStep ? 'button' : 'submit'}
          onClick={mode === 'login' && otpStep ? handleVerifyOTP : undefined}
          disabled={loading}
          className="group relative mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#071a3d] text-white hover:bg-[#ffee8c] hover:text-[#071a3d] dark:bg-[#c78c06] dark:text-black dark:hover:bg-[#ffee8c] px-5 py-3 text-sm font-bold shadow-md transition-all disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <>
              <span>
                {mode === 'signup'
                  ? 'Create Account'
                  : otpStep
                  ? 'Verify OTP'
                  : 'Sign In'}
              </span>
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
