import { supabase } from "../lib/supabase"

const withTimeout = (promise, timeoutMs = 5000) => {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`Request timeout after ${timeoutMs}ms`)), timeoutMs)),
  ])
}

export const authService = {
  /**
   * Customer Registration
   */
  register: async (email, password, fullName, phone, address) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      })

      if (authError) throw authError

      // Wait a moment for the trigger to create the profile
      await new Promise((resolve) => setTimeout(resolve, 500))

      // Update the profile with additional information
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          phone,
          address,
        })
        .eq("id", authData.user.id)
        .select()
        .maybeSingle()

      if (profileError) {
        console.error("Profile update error:", profileError)
        // Don't throw here, profile was created by trigger
      }

      return { user: authData.user, profile }
    } catch (error) {
      throw new Error(error.message || "Registration failed")
    }
  },

  /**
   * Customer/Admin Login
   */
  login: async (email, password) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) throw authError

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .single()

      if (profileError) throw profileError

      return { user: authData.user, profile }
    } catch (error) {
      throw new Error(error.message || "Login failed")
    }
  },

  /**
   * Logout
   */
  logout: async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    } catch (error) {
      throw new Error(error.message || "Logout failed")
    }
  },

  /**
   * Get current user
   */
  getCurrentUser: async () => {
    try {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser()
      if (error) throw error
      return user
    } catch (error) {
      throw new Error(error.message || "Failed to get user")
    }
  },

  /**
   * Get user profile with role
   */
  getProfile: async (userId) => {
    try {
      console.log("[v0] Fetching profile for user:", userId)

      const { data, error } = await withTimeout(
        supabase.from("profiles").select("*").eq("id", userId).single(),
        5000, // 5 second timeout
      )

      if (error) {
        console.error("[v0] Profile fetch error:", error)

        if (error.code === "PGRST116") {
          throw new Error("Profile not found in database. Please ensure a profile exists for this user.")
        }

        if (error.code === "42501" || error.message?.includes("row-level security")) {
          throw new Error(
            "RLS Policy Error: Row Level Security is blocking profile access. Check that policies allow users to read their own profiles.",
          )
        }

        throw new Error(`Database error: ${error.message}`)
      }

      if (!data) {
        throw new Error("Profile not found for this user.")
      }

      console.log("[v0] Profile fetched successfully:", { id: data.id, role: data.role })
      return data
    } catch (error) {
      console.error("[v0] getProfile failed:", error)

      if (error.message.includes("timeout")) {
        throw new Error("Profile fetch timed out. This is likely an RLS policy issue. Check your Supabase policies.")
      }

      throw error
    }
  },

  /**
   * Update user profile
   */
  updateProfile: async (userId, updates) => {
    try {
      const { data, error } = await supabase.from("profiles").update(updates).eq("id", userId).select().single()

      if (error) throw error
      return data
    } catch (error) {
      throw new Error(error.message || "Failed to update profile")
    }
  },

  /**
   * Update password
   */
  updatePassword: async (newPassword) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (error) throw error
      return data
    } catch (error) {
      throw new Error(error.message || "Failed to update password")
    }
  },
}
