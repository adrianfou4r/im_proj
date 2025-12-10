"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { ArrowLeft, Plus, X, Upload, ImageIcon } from "lucide-react"
import AdminLayout from "../../layouts/AdminLayout"
import AlertBanner from "../../components/admin/AlertBanner"
import productService from "../../services/productService"
import categoryService from "../../services/categoryService"
import inventoryService from "../../services/inventoryService"
import storageService from "../../services/storageService"

export default function AddProduct() {
  const navigate = useNavigate()
  const [alert, setAlert] = useState(null)
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [newCategory, setNewCategory] = useState({ name: "", description: "" })
  const [categoryLoading, setCategoryLoading] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    sku: "",
    price: "",
    stock: "",
    description: "",
    image_url: "",
  })

  useEffect(() => {
    console.log("[v0] AddProduct component mounted")
    const loadCategories = async () => {
      try {
        console.log("[v0] Loading categories...")
        const response = await categoryService.getAll()
        console.log("[v0] Categories response:", response)

        if (response.error) {
          throw new Error(response.error)
        }

        setCategories(response.data || [])
      } catch (error) {
        console.error("[v0] Failed to load categories:", error)
        setAlert({ type: "error", message: "Failed to load categories" })
        setCategories([])
      }
    }
    loadCategories()
  }, [])

  const handleAddCategory = async (e) => {
    e.preventDefault()
    setCategoryLoading(true)

    try {
      const result = await categoryService.create({
        name: newCategory.name,
        slug: newCategory.name.toLowerCase().replace(/\s+/g, "-"),
        description: newCategory.description,
      })

      if (result.error) {
        throw new Error(result.error)
      }

      const response = await categoryService.getAll()
      setCategories(response.data || [])

      if (result.data) {
        setFormData({ ...formData, category_id: result.data.id })
      }

      setAlert({ type: "success", message: "Category added successfully!" })
      setShowCategoryModal(false)
      setNewCategory({ name: "", description: "" })
    } catch (error) {
      setAlert({ type: "error", message: error.message || "Failed to add category" })
    } finally {
      setCategoryLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setAlert(null)

    try {
      let imageUrl = formData.image_url

      if (imageFile) {
        try {
          setUploadingImage(true)
          const uploadResult = await storageService.uploadImage(imageFile)
          imageUrl = uploadResult.url
        } catch (uploadError) {
          console.error("Image upload failed:", uploadError)
          setAlert({
            type: "warning",
            message: "Product will be added without image. Storage bucket may not be set up.",
          })
          imageUrl = "" // Continue without image
        } finally {
          setUploadingImage(false)
        }
      }

      const newProduct = await productService.create({
        ...formData,
        image_url: imageUrl,
      })

      if (formData.stock > 0) {
        await inventoryService.logChange({
          product_id: newProduct.id,
          action: "add",
          quantity: Number.parseInt(formData.stock),
          previous_stock: 0,
          new_stock: Number.parseInt(formData.stock),
          reason: "Initial stock - Product created",
        })
      }

      setAlert({ type: "success", message: "Product added successfully!" })
      setTimeout(() => {
        navigate("/admin/products")
      }, 1500)
    } catch (error) {
      setAlert({ type: "error", message: error.message || "Failed to add product" })
    } finally {
      setLoading(false)
      setUploadingImage(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleImageChange = (e) => {
    try {
      const file = e.target.files?.[0]
      console.log("[v0] Image file selected:", file)

      if (!file) return

      if (!file.type.startsWith("image/")) {
        setAlert({ type: "error", message: "Please select a valid image file" })
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        setAlert({ type: "error", message: "Image size should not exceed 5MB" })
        return
      }

      setImageFile(file)

      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.onerror = (error) => {
        console.error("[v0] FileReader error:", error)
        setAlert({ type: "error", message: "Failed to read image file" })
      }
      reader.readAsDataURL(file)
    } catch (error) {
      console.error("[v0] Error in handleImageChange:", error)
      setAlert({ type: "error", message: "Error handling image file" })
    }
  }

  const handleRemoveImage = () => {
    try {
      setImageFile(null)
      setImagePreview(null)
      setFormData({ ...formData, image_url: "" })
    } catch (error) {
      console.error("[v0] Error removing image:", error)
    }
  }

  return (
    <AdminLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/admin/products")}
            className="rounded-lg p-2 hover:bg-gray-100 transition-all duration-200 hover:scale-110"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Add New Product</h1>
        </div>

        {alert && <AlertBanner type={alert.type} message={alert.message} />}

        <div className="rounded-lg border bg-gray-50 p-6 shadow animate-in fade-in slide-in-from-bottom duration-500">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Product Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all duration-200 focus:shadow-md"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">SKU</label>
              <input
                type="text"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                required
                placeholder="e.g., BRK-001"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all duration-200 focus:shadow-md"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <div className="flex gap-2">
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleChange}
                  required
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all duration-200 focus:shadow-md"
                >
                  <option value="">Select a category</option>
                  {Array.isArray(categories) &&
                    categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>
                <button
                  type="button"
                  onClick={() => setShowCategoryModal(true)}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-all duration-200 flex items-center gap-2 hover:shadow-md active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price (₱)</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Stock</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Product Image</label>
              {!imagePreview ? (
                <div className="relative">
                  <input
                    type="file"
                    id="image-upload"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="image-upload"
                    className="flex flex-col items-center justify-center w-full h-40 px-4 py-6 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:border-gray-400 hover:bg-gray-100 transition-all duration-200"
                  >
                    <Upload className="w-8 h-8 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600 mb-1">Click to upload product image</p>
                    <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 5MB</p>
                  </label>
                </div>
              ) : (
                <div className="relative">
                  <img
                    src={imagePreview || "/placeholder.svg"}
                    alt="Product preview"
                    className="w-full h-64 object-cover rounded-lg border border-gray-300"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all duration-200 hover:scale-110"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                    <ImageIcon className="w-4 h-4" />
                    <span className="truncate">{imageFile?.name}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={loading || uploadingImage}
                className="flex-1 rounded-lg bg-black px-4 py-2 text-white hover:bg-gray-800 transition-all duration-200 hover:shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploadingImage ? "Uploading Image..." : loading ? "Adding..." : "Add Product"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin/products")}
                className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-all duration-200"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      {showCategoryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6 animate-in zoom-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Add New Category</h3>
              <button
                onClick={() => {
                  setShowCategoryModal(false)
                  setNewCategory({ name: "", description: "" })
                }}
                className="text-gray-400 hover:text-gray-600 transition-all duration-200 hover:rotate-90"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCategory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category Name</label>
                <input
                  type="text"
                  value={newCategory.name}
                  onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                  required
                  placeholder="e.g., Brakes, Filters"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all duration-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description (Optional)</label>
                <textarea
                  value={newCategory.description}
                  onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                  rows="3"
                  placeholder="Brief description of this category"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all duration-200"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCategoryModal(false)
                    setNewCategory({ name: "", description: "" })
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={categoryLoading}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-all duration-200 hover:shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {categoryLoading ? "Adding..." : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  )
}
