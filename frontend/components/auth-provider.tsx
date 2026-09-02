'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'

export interface UserProfile {
  firstName: string
  lastName: string
  email: string
  gender: string
}

interface SignUpData {
  firstName: string
  lastName: string
  email: string
  gender: string
  password: string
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
        setUser(JSON.parse(savedUser))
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

  const login = async (email: string, _password: string) => {
    // Demo authentication - accepts valid credentials
    if (!email || !email.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' }
    }

    // Check if we have registered user matching email or build a user profile
    const existing = user && user.email === email ? user : {
      firstName: email.split('@')[0].replace(/[^a-zA-Z]/g, '') || 'User',
      lastName: 'Member',
      email,
      gender: 'Prefer not to say',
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

    const newUser: UserProfile = {
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim(),
      gender: data.gender,
    }

    setUser(newUser)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser))
    } catch {
      // ignore
    }
    return { success: true }
  }

  const logout = () => {
    setUser(null)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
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
