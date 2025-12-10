import { supabase } from "../lib/supabase"

export const orderService = {
  /**
   * Create new order with items
   */
  createOrder: async (orderData) => {
    try {
      const { items, ...orderInfo } = orderData

      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("User must be authenticated to create an order")
      }

      // Calculate totals
      const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
      const shipping_fee = 0 // Free shipping
      const total = subtotal + shipping_fee

      const orderToInsert = {
        ...orderInfo,
        user_id: user.id, // Add the authenticated user's ID
        subtotal,
        shipping_fee,
        total,
        status: "pending",
      }

      // Insert order
      const { data: order, error: orderError } = await supabase.from("orders").insert([orderToInsert]).select().single()

      if (orderError) throw orderError

      // Prepare order items
      const orderItems = items.map((item) => ({
        order_id: order.id,
        product_id: item.product_id,
        product_name: item.name || "",
        product_sku: item.sku || "",
        quantity: item.quantity,
        price: item.price,
        subtotal: item.price * item.quantity,
      }))

      // Insert order items
      const { error: itemsError } = await supabase.from("order_items").insert(orderItems)

      if (itemsError) throw itemsError

      return order
    } catch (error) {
      console.error("Error creating order:", error)
      throw error
    }
  },

  /**
   * Get orders for a user
   */
  getUserOrders: async (userId) => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            products (
              name,
              image_url
            )
          )
        `)
        .eq("user_id", userId)
        .order("created_at", { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error("Error fetching user orders:", error)
      throw error
    }
  },

  /**
   * Get orders for current authenticated user
   */
  getMyOrders: async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error("User must be authenticated")
      }

      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            products (
              name,
              image_url
            )
          )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      if (error) throw error
      return { data: data || [], error: null }
    } catch (error) {
      console.error("Error fetching my orders:", error)
      return { data: null, error }
    }
  },

  /**
   * Get all orders (Admin only)
   */
  getAllOrders: async (filters = {}) => {
    try {
      let query = supabase.from("orders").select(`
          *,
          order_items (
            *
          )
        `)

      // Apply status filter
      if (filters.status) {
        query = query.eq("status", filters.status)
      }

      // Apply date range filter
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
      console.error("Error fetching all orders:", error)
      throw error
    }
  },

  /**
   * Get order by ID
   */
  getOrderById: async (orderId) => {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select(`
          *,
          order_items (
            *,
            products (
              name,
              image_url
            )
          )
        `)
        .eq("id", orderId)
        .single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("Error fetching order:", error)
      throw error
    }
  },

  /**
   * Alias for getOrderById (used by customer pages)
   */
  getById: async (orderId) => {
    try {
      const data = await orderService.getOrderById(orderId)
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  },

  /**
   * Update order status (Admin only)
   */
  updateStatus: async (orderId, status) => {
    return orderService.updateOrderStatus(orderId, status)
  },

  updateOrderStatus: async (orderId, status) => {
    try {
      const { data, error } = await supabase.from("orders").update({ status }).eq("id", orderId).select().single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("Error updating order status:", error)
      throw error
    }
  },

  /**
   * Get order statistics (Admin only)
   */
  getOrderStats: async () => {
    try {
      // Get total orders
      const { count: totalOrders, error: ordersError } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })

      if (ordersError) throw ordersError

      // Get pending orders
      const { count: pendingOrders, error: pendingError } = await supabase
        .from("orders")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending")

      if (pendingError) throw pendingError

      // Get total revenue
      const { data: revenueData, error: revenueError } = await supabase
        .from("orders")
        .select("total")
        .neq("status", "cancelled")

      if (revenueError) throw revenueError

      const totalRevenue = revenueData.reduce((sum, order) => sum + Number.parseFloat(order.total), 0)

      return {
        totalOrders: totalOrders || 0,
        pendingOrders: pendingOrders || 0,
        totalRevenue,
      }
    } catch (error) {
      console.error("Error fetching order stats:", error)
      throw error
    }
  },
}

export default orderService
