import { supabase } from "../lib/supabase"

export const storageService = {
  /**
   * Upload image to Supabase Storage
   * @param {File} file - The image file to upload
   * @param {string} folder - Optional folder name (e.g., 'products')
   * @returns {Promise<{url: string, path: string}>}
   */
  uploadImage: async (file, folder = "products") => {
    try {
      if (!file) {
        throw new Error("No file provided")
      }

      // Generate unique filename
      const fileExt = file.name.split(".").pop()
      const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`

      // Upload file to Supabase Storage
      const { data, error } = await supabase.storage.from("product-images").upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
      })

      if (error) {
        console.error("[v0] Storage upload error:", error)
        throw new Error(error.message || "Failed to upload image")
      }

      // Get public URL
      const {
        data: { publicUrl },
      } = supabase.storage.from("product-images").getPublicUrl(fileName)

      return {
        url: publicUrl,
        path: data.path,
      }
    } catch (error) {
      console.error("[v0] Error uploading image:", error)
      throw new Error(error.message || "Failed to upload image. Please ensure storage bucket is set up.")
    }
  },

  /**
   * Delete image from Supabase Storage
   * @param {string} path - The file path to delete
   */
  deleteImage: async (path) => {
    try {
      const { error } = await supabase.storage.from("product-images").remove([path])

      if (error) throw error
      return true
    } catch (error) {
      console.error("Error deleting image:", error)
      throw error
    }
  },

  /**
   * Get public URL for an image
   * @param {string} path - The file path
   */
  getPublicUrl: (path) => {
    const {
      data: { publicUrl },
    } = supabase.storage.from("product-images").getPublicUrl(path)
    return publicUrl
  },
}

export default storageService
