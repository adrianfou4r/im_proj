"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { authService } from "../services/authService"
import { supabase } from "../lib/supabase"

const AdminAuthContext = createContext()

export function useAdminAuth() {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider")
  }
  return context
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()
        if (session?.user) {
          try {
            const profile = await authService.getProfile(session.user.id)
            if (profile && profile.role === "admin") {
              setAdmin({ ...session.user, profile })
            }
          } catch (error) {
            console.error("[v0] Error fetching profile on init:", error)
          }
        }
      } catch (error) {
        console.error("[v0] Error initializing admin auth:", error)
      } finally {
        setLoading(false)
      }
    }

    initAuth()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        try {
          const profile = await authService.getProfile(session.user.id)
          if (profile && profile.role === "admin") {
            setAdmin({ ...session.user, profile })
          } else {
            setAdmin(null)
          }
        } catch (error) {
          console.error("[v0] Error fetching profile on auth change:", error)
          setAdmin(null)
        }
      } else {
        setAdmin(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  const login = async (email, password) => {
    console.log("[v0] AdminAuth login starting for:", email)

    try {
      const result = await authService.login(email, password)
      console.log("[v0] AuthService login result:", { userId: result.user.id, hasProfile: !!result.profile })

      const { user: authUser, profile } = result

      if (!profile) {
        throw new Error("Profile not found. Please ensure the admin profile is created in the database.")
      }

      if (profile.role !== "admin") {
        console.log("[v0] User role is not admin:", profile.role)
        await authService.logout()
        throw new Error("Unauthorized: Admin access required")
      }

      console.log("[v0] Admin login successful, setting admin state")
      setAdmin({ ...authUser, profile })
      return { ...authUser, profile }
    } catch (error) {
      console.error("[v0] AdminAuth login error:", error)
      throw error
    }
  }

  const logout = async () => {
    await authService.logout()
    setAdmin(null)
  }

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}
