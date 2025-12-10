import { supabase } from "../lib/supabase"

const categoryService = {
  /**
   * Get all categories
   */
  async getAll() {
    try {
      const { data, error } = await supabase.from("categories").select("*").order("name", { ascending: true })

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error: error.message }
    }
  },

  /**
   * Get category by ID
   */
  async getById(categoryId) {
    try {
      const { data, error } = await supabase.from("categories").select("*").eq("id", categoryId).single()

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error: error.message }
    }
  },

  /**
   * Create category (Admin only)
   */
  async create(categoryData) {
    try {
      const { data, error } = await supabase.from("categories").insert([categoryData]).select().single()

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error: error.message }
    }
  },

  /**
   * Update category (Admin only)
   */
  async update(categoryId, updates) {
    try {
      const { data, error } = await supabase.from("categories").update(updates).eq("id", categoryId).select().single()

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error: error.message }
    }
  },

  /**
   * Delete category (Admin only)
   */
  async delete(categoryId) {
    try {
      const { error } = await supabase.from("categories").delete().eq("id", categoryId)

      if (error) throw error
      return { error: null }
    } catch (error) {
      return { error: error.message }
    }
  },
}

export default categoryService
