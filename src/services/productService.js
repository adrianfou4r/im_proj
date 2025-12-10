import { supabase } from "../lib/supabase"

export const productService = {
  /**
   * Get all products with optional filters
   */
  getProducts: async (filters = {}) => {
    try {
      let query = supabase.from("products").select(`
        *,
        categories (
          id,
          name,
          slug
        )
      `)

      // Apply category filter
      if (filters.category) {
        query = query.eq("category_id", filters.category)
      }

      // Apply search filter
      if (filters.search) {
        query = query.or(
          `name.ilike.%${filters.search}%,sku.ilike.%${filters.search}%,description.ilike.%${filters.search}%`,
        )
      }

      // Apply limit
      if (filters.limit) {
        query = query.limit(filters.limit)
      }

      // Apply sorting
      if (filters.sortBy) {
        if (filters.sortBy === "price-low") {
          query = query.order("price", { ascending: true })
        } else if (filters.sortBy === "price-high") {
          query = query.order("price", { ascending: false })
        } else if (filters.sortBy === "name") {
          query = query.order("name", { ascending: true })
        }
      } else {
        query = query.order("created_at", { ascending: false })
      }

      const { data, error } = await query

      if (error) throw error

      return (data || []).map((product) => ({
        ...product,
        image: product.image_url,
        category: product.categories?.name || "Uncategorized",
      }))
    } catch (error) {
      console.error("Error fetching products:", error)
      throw error
    }
  },

  /**
   * Get single product by ID
   */
  getProductById: async (productId) => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select(`
          *,
          categories (
            id,
            name,
            slug
          )
        `)
        .eq("id", productId)
        .single()

      if (error) throw error

      return {
        ...data,
        image: data.image_url,
        category: data.categories?.name || "Uncategorized",
      }
    } catch (error) {
      console.error("Error fetching product:", error)
      throw error
    }
  },

  /**
   * Create new product (Admin only)
   */
  create: async (productData) => {
    try {
      const { data, error } = await supabase.from("products").insert([productData]).select().single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("Error creating product:", error)
      throw error
    }
  },

  /**
   * Update product (Admin only)
   */
  update: async (productId, updates) => {
    try {
      const { data, error } = await supabase.from("products").update(updates).eq("id", productId).select().single()

      if (error) throw error
      return data
    } catch (error) {
      console.error("Error updating product:", error)
      throw error
    }
  },

  /**
   * Delete product (Admin only)
   */
  deleteProduct: async (productId) => {
    try {
      const { error } = await supabase.from("products").delete().eq("id", productId)

      if (error) throw error
      return true
    } catch (error) {
      console.error("Error deleting product:", error)
      throw error
    }
  },

  /**
   * Get low stock products (Admin only)
   */
  getLowStockProducts: async (threshold = 10) => {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .lte("stock", threshold)
        .order("stock", { ascending: true })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error("Error fetching low stock products:", error)
      throw error
    }
  },

  createProduct: async (productData) => productService.create(productData),
  updateProduct: async (productId, updates) => productService.update(productId, updates),
  getById: async (productId) => productService.getProductById(productId),
  delete: async (productId) => productService.deleteProduct(productId),
}

export default productService
