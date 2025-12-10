"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { authService } from "../services/authService"
import { supabase } from "../lib/supabase"

const AuthContext = createContext()

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()
        if (session?.user) {
          const profile = await authService.getProfile(session.user.id)
          setUser({ ...session.user, profile })
        }
      } catch (error) {
        console.error("Error initializing auth:", error)
      } finally {
        setLoading(false)
      }
    }

    initAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const profile = await authService.getProfile(session.user.id)
        setUser({ ...session.user, profile })
      } else {
        setUser(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const login = async (email, password) => {
    const { user: authUser, profile } = await authService.login(email, password)
    setUser({ ...authUser, profile })
    return { ...authUser, profile }
  }

  const register = async (email, password, fullName, phone, address) => {
    const { user: authUser, profile } = await authService.register(email, password, fullName, phone, address)
    setUser({ ...authUser, profile })
    return { ...authUser, profile }
  }

  const logout = async () => {
    await authService.logout()
    setUser(null)
  }

  const updateProfile = async (data) => {
    const updatedProfile = await authService.updateProfile(user.id, data)
    setUser({ ...user, profile: updatedProfile })
    return updatedProfile
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
