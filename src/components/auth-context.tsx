"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { User } from "../lib/types"
import { getLoggedInUser, loginUser, registerUser, logoutUser, updateUser } from "../lib/auth"

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string) => { success: boolean; error?: string }
  signup: (name: string, email: string, password: string) => { success: boolean; error?: string }
  logout: () => void
  updateProfile: (updates: {
    name?: string
    email?: string
    password?: string
    phone?: string
    location?: string
    bio?: string
    avatar?: string | null
  }) => { success: boolean; error?: string }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getLoggedInUser())
  const [isLoading] = useState(false)

  const login = (email: string, password: string) => {
    const result = loginUser(email, password)
    if (result.success && result.user) {
      setUser(result.user)
    }
    return result
  }

  const signup = (name: string, email: string, password: string) => {
    const result = registerUser(name, email, password)
    if (result.success && result.user) {
      setUser(result.user)
    }
    return result
  }

  const logout = () => {
    logoutUser()
    setUser(null)
  }

  const updateProfile = (updates: {
    name?: string
    email?: string
    password?: string
    phone?: string
    location?: string
    bio?: string
    avatar?: string | null
  }) => {
    if (!user) {
      return { success: false, error: "Not logged in" }
    }
    const result = updateUser(user.id, updates)
    if (result.success && result.user) {
      setUser(result.user)
    }
    return result
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
