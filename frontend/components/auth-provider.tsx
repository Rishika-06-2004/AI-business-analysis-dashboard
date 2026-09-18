'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import { API_URL } from '@/lib/api'

export interface UserProfile {
  firstName: string
  lastName: string
  email: string
  gender: string
  country?: string
  inOrganization?: 'yes' | 'no'
  organizationName?: string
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
  authModalTab: 'login' | 'signup'
  openAuthModal: (tab?: 'login' | 'signup') => void
  closeAuthModal: () => void
  setAuthModalTab: (tab: 'login' | 'signup') => void
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  signup: (data: SignUpData) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  setAuthenticatedUser: (user: UserProfile) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const STORAGE_KEY = 'lumen_auth_user'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [authModalTab, setAuthModalTab] = useState<'login' | 'signup'>('login')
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
        setUser(parsed)
      }
    } catch {
      // ignore storage errors
    } finally {
      setIsInitialized(true)
    }
  }, [])

  const openAuthModal = (tab: 'login' | 'signup' = 'login') => {
    setAuthModalTab(tab)
    setAuthModalOpen(true)
  }

  const closeAuthModal = () => {
    setAuthModalOpen(false)
  }

  const capitalize = (str: string) => str ? str.trim().charAt(0).toUpperCase() + str.trim().slice(1) : ''

  const login = async (email: string, _password: string) => {
    // Demo authentication - accepts valid credentials
    if (!email || !email.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' }
    }

    let fName = 'Rishika'
    let lName = 'Bhowmick'

    const emailPrefix = email.split('@')[0]
    if (emailPrefix.toLowerCase().includes('rishika')) {
      fName = 'Rishika'
      lName = 'Bhowmick'
    } else {
      const parts = emailPrefix.split(/[._-]/)
      if (parts.length > 1) {
        fName = capitalize(parts[0])
        lName = capitalize(parts[1])
      } else {
        fName = capitalize(parts[0])
        lName = ''
      }
    }

    const existing: UserProfile = user && user.email === email ? {
      ...user,
      firstName: capitalize(user.firstName || fName),
      lastName: user.lastName === 'Member' ? lName : capitalize(user.lastName || lName),
    } : {
      firstName: fName,
      lastName: lName,
      email: email.trim(),
      gender: 'Female',
      country: 'India',
    }

    setUser(existing)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(existing))
    } catch {
      // ignore
    }
    return { success: true }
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
