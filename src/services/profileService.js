import { supabase } from "../lib/supabase"

export const profileService = {
  /**
   * Get user profile by user ID
   */
  getProfile: async (userId) => {
    try {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("Error fetching profile:", error)
      throw error
    }
  },

  /**
   * Update user profile
   */
  updateProfile: async (userId, updates) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", userId)
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("Error updating profile:", error)
      throw error
    }
  },

  /**
   * Create user profile (usually called during registration)
   */
  createProfile: async (userId, profileData) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .insert([
          {
            id: userId,
            ...profileData,
          },
        ])
        .select()
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("Error creating profile:", error)
      throw error
    }
  },
}
