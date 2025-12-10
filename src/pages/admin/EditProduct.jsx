"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Package, DollarSign, Box, ImageIcon, FileText, Plus, Minus, Upload, X } from "lucide-react"
import AdminLayout from "../../layouts/AdminLayout"
import AlertBanner from "../../components/admin/AlertBanner"
import productService from "../../services/productService"
import categoryService from "../../services/categoryService"
import inventoryService from "../../services/inventoryService"
import storageService from "../../services/storageService"

export default function EditProduct() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [alert, setAlert] = useState(null)
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState([])
  const [stockAdjustment, setStockAdjustment] = useState({ amount: 0, reason: "" })
  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    sku: "",
    price: "",
    stock: "",
    description: "",
    image_url: "",
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [uploadingImage, setUploadingImage] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [product, cats] = await Promise.all([productService.getById(id), categoryService.getAll()])

        if (product) {
          setFormData({
            name: product.name,
            category_id: product.category_id,
            sku: product.sku,
            price: product.price,
            stock: product.stock,
            description: product.description || "",
            image_url: product.image_url || "",
          })
        }
        setCategories(cats)
      } catch (error) {
        setAlert({ type: "error", message: "Failed to load product" })
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      let imageUrl = formData.image_url
      if (imageFile) {
        setUploadingImage(true)
        const uploadResult = await storageService.uploadImage(imageFile)
        imageUrl = uploadResult.url
        setUploadingImage(false)
      }

      await productService.update(id, {
        ...formData,
        image_url: imageUrl,
      })

      setAlert({ type: "success", message: "Product updated successfully!" })
      setTimeout(() => {
        navigate("/admin/products")
      }, 1500)
    } catch (error) {
      setAlert({ type: "error", message: error.message || "Failed to update product" })
    } finally {
      setLoading(false)
      setUploadingImage(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleStockAdjustment = async (type) => {
    if (!stockAdjustment.amount || stockAdjustment.amount <= 0) {
      setAlert({ type: "error", message: "Please enter a valid adjustment amount" })
      return
    }

    const newStock =
      type === "add"
        ? Number.parseInt(formData.stock) + Number.parseInt(stockAdjustment.amount)
        : Number.parseInt(formData.stock) - Number.parseInt(stockAdjustment.amount)

    if (newStock < 0) {
      setAlert({ type: "error", message: "Stock cannot be negative" })
      return
    }

    try {
      await productService.update(id, { ...formData, stock: newStock })

      await inventoryService.logInventoryChange({
        product_id: id,
        action: type,
        quantity: Number.parseInt(stockAdjustment.amount),
        previous_stock: Number.parseInt(formData.stock),
        new_stock: newStock,
        reason: stockAdjustment.reason || `Stock ${type === "add" ? "addition" : "removal"}`,
      })

      setFormData({ ...formData, stock: newStock })
      setAlert({ type: "success", message: `Stock ${type === "add" ? "added" : "removed"} successfully` })
      setStockAdjustment({ amount: 0, reason: "" })
    } catch (error) {
      setAlert({ type: "error", message: error.message || "Failed to adjust stock" })
    }
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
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
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setImageFile(null)
    setImagePreview(null)
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600">Loading...</div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/admin/products")}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
              <p className="text-sm text-gray-500 mt-1">Update product information and manage inventory</p>
            </div>
          </div>
        </div>

        {alert && <AlertBanner type={alert.type} message={alert.message} />}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Basic Information
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Product Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Enter product name"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">SKU *</label>
                  <input
                    type="text"
                    name="sku"
                    value={formData.sku}
                    onChange={handleChange}
                    required
                    placeholder="e.g., BRK-001"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                  <select
                    name="category_id"
                    value={formData.category_id}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  >
                    <option value="">Select a category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Pricing & Inventory
                </h2>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Price (₱) *
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Box className="w-4 h-4" />
                      Current Stock *
                    </label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleChange}
                      required
                      min="0"
                      placeholder="0"
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Product Description
                </h2>
              </div>
              <div className="p-6">
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="5"
                  placeholder="Enter product description, specifications, and details..."
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all resize-none"
                />
              </div>
            </div>

            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <ImageIcon className="w-5 h-5" />
                  Product Image
                </h2>
              </div>
              <div className="p-6">
                {!imagePreview && !formData.image_url ? (
                  <div className="relative">
                    <input
                      type="file"
                      id="image-upload-edit"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    <label
                      htmlFor="image-upload-edit"
                      className="flex flex-col items-center justify-center w-full h-40 px-4 py-6 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:border-gray-400 hover:bg-gray-50 transition-all duration-200"
                    >
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <p className="text-sm text-gray-600 mb-1">Click to upload product image</p>
                      <p className="text-xs text-gray-500">PNG, JPG, WEBP up to 5MB</p>
                    </label>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative">
                      <img
                        src={imagePreview || formData.image_url || "/placeholder.svg"}
                        alt="Product preview"
                        className="w-full h-64 object-cover rounded-lg border border-gray-200"
                      />
                      {imagePreview && (
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-all duration-200"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    {!imagePreview && (
                      <div>
                        <input
                          type="file"
                          id="image-upload-edit"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="hidden"
                        />
                        <label
                          htmlFor="image-upload-edit"
                          className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-all duration-200"
                        >
                          <Upload className="w-4 h-4" />
                          Change Image
                        </label>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-lg shadow border sticky top-6">
              <div className="px-6 py-4 border-b bg-white">
                <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Box className="w-5 h-5" />
                  Stock Adjustment
                </h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Adjustment Amount</label>
                  <input
                    type="number"
                    value={stockAdjustment.amount}
                    onChange={(e) => setStockAdjustment({ ...stockAdjustment, amount: e.target.value })}
                    min="0"
                    placeholder="Enter quantity"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Reason</label>
                  <textarea
                    value={stockAdjustment.reason}
                    onChange={(e) => setStockAdjustment({ ...stockAdjustment, reason: e.target.value })}
                    rows="3"
                    placeholder="Enter adjustment reason"
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black transition-all resize-none"
                  />
                </div>

                <div className="pt-4 border-t space-y-2">
                  <button
                    type="button"
                    onClick={() => handleStockAdjustment("add")}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add Stock
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStockAdjustment("remove")}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                    Remove Stock
                  </button>
                </div>

                <div className="pt-4 border-t">
                  <div className="bg-white rounded-lg p-4 border">
                    <p className="text-xs text-gray-500 mb-2">Current Stock</p>
                    <p className="text-2xl font-bold text-gray-900">{formData.stock || 0}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow border p-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleSubmit}
              disabled={loading || uploadingImage}
              className="flex-1 px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors font-medium disabled:opacity-50"
            >
              {uploadingImage ? "Uploading Image..." : loading ? "Updating..." : "Update Product"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/products")}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
