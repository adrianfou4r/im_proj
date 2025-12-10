import { supabase } from "../lib/supabase"

const inventoryService = {
  /**
   * Get inventory logs with filters
   */
  async getInventoryLogs(filters = {}) {
    try {
      let query = supabase.from("inventory_logs").select(`
        *,
        products (
          name,
          sku
        )
      `)

      if (filters.productId) {
        query = query.eq("product_id", filters.productId)
      }

      if (filters.action) {
        query = query.eq("action", filters.action)
      }

      if (filters.startDate) {
        query = query.gte("created_at", filters.startDate)
      }
      if (filters.endDate) {
        query = query.lte("created_at", filters.endDate)
      }

      query = query.order("created_at", { ascending: false })

      const { data, error } = await query

      if (error) throw error
      return data || []
    } catch (error) {
      console.error("[v0] Error fetching inventory logs:", error)
      throw error
    }
  },

  /**
   * Manually log inventory change (Admin only)
   */
  async logChange(logData) {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      const logEntry = {
        ...logData,
        admin_id: user?.id || null,
      }

      const { data, error } = await supabase.from("inventory_logs").insert([logEntry]).select().single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("[v0] Error logging inventory change:", error)
      throw error
    }
  },
}

export default inventoryService
