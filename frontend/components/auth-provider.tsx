'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { API_URL } from '@/lib/api'

export interface UserProfile {
  userId?: string
  organizationId?: string | null
  firstName: string
  lastName: string
  email: string
  gender: string
  country?: string
  inOrganization?: 'yes' | 'no'
  organizationName?: string
  avatarUrl?: string
  industry?: string
  orgAddress?: string
  orgCountry?: string
  orgState?: string
  orgCity?: string
  orgZipCode?: string
}

interface SignUpData {
  firstName: string
  lastName: string
  email: string
  gender: string
  country?: string
  password: string
  inOrganization?: 'yes' | 'no'
  organizationName?: string
  industry?: string
  orgAddress?: string
  orgCountry?: string
  orgState?: string
  orgCity?: string
  orgZipCode?: string
}

interface AuthContextType {
  user: UserProfile | null
  authModalOpen: boolean
  authModalTab: 'login' | 'signup' | 'forgot-password'
  openAuthModal: (tab?: 'login' | 'signup' | 'forgot-password') => void
  closeAuthModal: () => void
  setAuthModalTab: (tab: 'login' | 'signup' | 'forgot-password') => void
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (data: SignUpData) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  setAuthenticatedUser: (user: UserProfile) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEY = 'insightflow_auth_user'
const AVATAR_STORAGE_KEY = 'insightflow_profile_photos'

const readStoredAvatars = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(AVATAR_STORAGE_KEY) ?? '{}')
  } catch {
    return {}
  }
}

const getStoredAvatar = (email?: string) => {
  if (!email) return undefined
  return readStoredAvatars()[email.trim().toLowerCase()]
}

const persistAvatar = (email: string, avatarUrl?: string) => {
  if (!avatarUrl) return
  try {
    const avatars = readStoredAvatars()
    avatars[email.trim().toLowerCase()] = avatarUrl
    localStorage.setItem(AVATAR_STORAGE_KEY, JSON.stringify(avatars))
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authModalTab, setAuthModalTab] = useState<'login' | 'signup' | 'forgot-password'>('login')
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_KEY)
      if (savedUser) {
        const parsed = JSON.parse(savedUser)
        // Update any old demo cache values
        if (parsed.gender === 'Prefer not to say') parsed.gender = 'Female'
        if (parsed.country === 'United States' || !parsed.country) parsed.country = 'India'
        if (parsed.lastName === 'Member') parsed.lastName = 'Bhowmick'
        if (parsed.firstName && parsed.firstName.toLowerCase() === 'rishikabhowmick') {
          parsed.firstName = 'Rishika'
          parsed.lastName = 'Bhowmick'
        }
        if (!parsed.avatarUrl) {
          parsed.avatarUrl = getStoredAvatar(parsed.email)
        }
        setUser(parsed)
      }
    } catch {
      // ignore storage errors
    } finally {
      setIsInitialized(true)
    }
  }, [])

  const openAuthModal = (tab: 'login' | 'signup' | 'forgot-password' = 'login') => {
    setAuthModalTab(tab)
    setAuthModalOpen(true)
  }

  const closeAuthModal = () => {
    setAuthModalOpen(false)
  }

  const capitalize = (str: string) => str ? str.trim().charAt(0).toUpperCase() + str.trim().slice(1) : ''

  const login = async (email: string, password: string) => {
    if (!email || !email.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' }
    }

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      })

      const data = await response.json()

      if (!response.ok) {
        return { success: false, error: data.detail || 'Invalid email or password.' }
      }

      const userProfile: UserProfile = {
        userId: data.user_id,
        organizationId: data.organization_id ?? null,
        firstName: data.first_name || data.email.split('@')[0].split(/[._-]/)[0],
        lastName: data.last_name || data.email.split('@')[0].split(/[._-]/)[1] || '',
        email: data.email,
        gender: data.gender || 'Female',
        country: data.country || 'India',
        inOrganization: data.in_organization || 'no',
        organizationName: data.organization_name,
        industry: data.industry,
        orgAddress: data.org_address,
        orgCountry: data.org_country,
        orgState: data.org_state,
        orgCity: data.org_city,
        orgZipCode: data.org_zip_code,
        avatarUrl: getStoredAvatar(data.email),
      }

      setUser(userProfile)
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(userProfile))
      } catch {
        // ignore
      }

      return { success: true }
    } catch (err) {
      console.error('Login error:', err)
      return { success: false, error: 'Unable to connect to the backend.' }
    }
  }

 
  const signup = async (data: SignUpData) => {
  if (!data.email || !data.email.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' }
  }

  if (!data.firstName.trim() || !data.lastName.trim()) {
    return { success: false, error: 'First and last name are required.' }
  }

  if (!data.gender) {
    return { success: false, error: 'Please select a gender.' }
  }

  if (!data.country) {
    return { success: false, error: 'Please select your country.' }
  }

  try {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        first_name: data.firstName.trim(),
        last_name: data.lastName.trim(),
        email: data.email.trim(),
        gender: data.gender,
        country: data.country,
        password: data.password,

        in_organization: data.inOrganization || 'no',

        organization_name: data.organizationName || null,
        industry: data.industry || null,
        org_address: data.orgAddress || null,
        org_country: data.orgCountry || null,
        org_state: data.orgState || null,
        org_city: data.orgCity || null,
        org_zip_code: data.orgZipCode || null,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: result.detail || 'Failed to create account.',
      }
    }

    // Create the frontend user profile
    const newUser: UserProfile = {
      userId: result.user_id,
      organizationId: result.organization_id ?? null,
      firstName: capitalize(data.firstName),
      lastName: capitalize(data.lastName),
      email: data.email.trim(),
      gender: data.gender,
      country: data.country,
      inOrganization: data.inOrganization || 'no',
      organizationName: data.organizationName,
      industry: data.industry,
      orgAddress: data.orgAddress,
      orgCountry: data.orgCountry,
      orgState: data.orgState,
      orgCity: data.orgCity,
      orgZipCode: data.orgZipCode,
    }

    setUser(newUser)

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser))
    } catch {
      // ignore storage errors
    }

    return { success: true }
  } catch (error) {
    console.error('Signup error:', error)

    return {
      success: false,
      error: 'Unable to connect to the server. Please make sure the backend is running.',
    }
  }
}

  const logout = () => {
    setUser(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  const setAuthenticatedUser = (user: UserProfile) => {
  setUser(user)

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
    persistAvatar(user.email, user.avatarUrl)
  } catch {
    // ignore storage errors
  }
}

  return (
    <AuthContext.Provider
      value={{
        user,
        authModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        setAuthModalTab,
        login,
        signup,
        logout,
        setAuthenticatedUser,
}}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
