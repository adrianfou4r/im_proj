"use client"

import { useParams, useNavigate } from "react-router-dom"
import { useState, useEffect } from "react"
import CustomerLayout from "../layouts/CustomerLayout"
import { productService } from "../services/productService"
import { useCart } from "../context/CartContext"
import { formatPrice } from "../lib/utils"
import { ShoppingCart, ArrowLeft, Package } from "lucide-react"
import ProductCard from "../components/ProductCard" // Import ProductCard

export default function ProductDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()

  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await productService.getProductById(id)
        setProduct(data)

        // Fetch related products
        if (data?.category_id) {
          const related = await productService.getProducts({
            category: data.category_id,
            limit: 4,
          })
          setRelatedProducts(related.filter((p) => p.id !== id))
        }
      } catch (error) {
        console.error("Error fetching product:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  if (loading) {
    return (
      <CustomerLayout>
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </CustomerLayout>
    )
  }

  if (!product) {
    return (
      <CustomerLayout>
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Product not found</h2>
          <p className="text-gray-600 mb-6">The product you're looking for doesn't exist</p>
          <button
            onClick={() => navigate("/products")}
            className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800"
          >
            Back to Products
          </button>
        </div>
      </CustomerLayout>
    )
  }

  const isLowStock = product.stock > 0 && product.stock <= 10
  const isOutOfStock = product.stock === 0

  const handleAddToCart = () => {
    if (!isOutOfStock) {
      addToCart(product)
    }
  }

  return (
    <CustomerLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/products")}
          className="flex items-center gap-2 text-gray-600 hover:text-black transition-all duration-200 hover:translate-x-[-4px] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </button>

        <div className="grid md:grid-cols-2 gap-8 mb-12 animate-in fade-in duration-500">
          <div className="bg-gray-100 rounded-lg overflow-hidden aspect-square">
            <img
              src={product.image || "/placeholder.svg"}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
            />
          </div>

          <div>
            <span className="inline-block text-sm bg-gray-100 text-gray-800 px-3 py-1 rounded mb-4 transition-colors duration-200 hover:bg-gray-200">
              {product.category}
            </span>
            <h1 className="text-3xl font-bold mb-4">{product.name}</h1>
            <p className="text-4xl font-bold mb-4">{formatPrice(product.price)}</p>

            <div className="mb-6">
              {isOutOfStock && (
                <div className="inline-flex items-center gap-2 bg-red-100 text-red-800 px-3 py-1 rounded text-sm animate-in fade-in duration-300">
                  Out of Stock
                </div>
              )}
              {isLowStock && !isOutOfStock && (
                <div className="inline-flex items-center gap-2 bg-orange-100 text-orange-800 px-3 py-1 rounded text-sm border border-orange-300 animate-in fade-in duration-300">
                  Low Stock - Only {product.stock} left
                </div>
              )}
              {!isLowStock && !isOutOfStock && (
                <p className="text-gray-600">
                  <span className="font-semibold">{product.stock}</span> units in stock
                </p>
              )}
            </div>

            <button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="w-full px-6 py-3 bg-black text-white rounded-md hover:bg-gray-800 transition-all duration-200 hover:shadow-md active:scale-95 disabled:bg-gray-300 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:active:scale-100 flex items-center justify-center gap-2 mb-6"
            >
              <ShoppingCart className="h-5 w-5" />
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </button>

            <div className="border-t pt-6">
              <h2 className="font-semibold mb-2">Description</h2>
              <p className="text-gray-600">{product.description}</p>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div className="animate-in fade-in slide-in-from-bottom duration-500">
            <h2 className="text-2xl font-bold mb-6">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((product) => (
                <ProductCard key={product.id} {...product} />
              ))}
            </div>
          </div>
        )}
      </div>
    </CustomerLayout>
  )
}
