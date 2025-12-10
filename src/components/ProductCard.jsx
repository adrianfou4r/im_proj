"use client"

import { Link } from "react-router-dom"
import { ShoppingCart } from "lucide-react"
import { useCart } from "../context/CartContext"
import { formatPrice } from "../lib/utils"

export default function ProductCard({ id, name, category, price, stock, image, description }) {
  const { addToCart } = useCart()
  const isLowStock = stock > 0 && stock <= 10
  const isOutOfStock = stock === 0

  const handleAddToCart = (e) => {
    e.preventDefault()
    if (!isOutOfStock) {
      addToCart({ id, name, category, price, stock, image, description })
    }
  }

  return (
    <div className="group overflow-hidden rounded-lg border bg-white transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <Link to={`/products/${id}`}>
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          <img
            src={image || "/placeholder.svg"}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </div>
      </Link>
      <div className="p-4">
        <div className="mb-2">
          <span className="rounded bg-gray-100 px-2 py-1 text-xs text-gray-800 transition-colors duration-200 group-hover:bg-gray-200">
            {category}
          </span>
        </div>
        <Link to={`/products/${id}`}>
          <h3 className="mb-2 line-clamp-2 text-lg font-semibold transition-all duration-200 hover:text-gray-600">
            {name}
          </h3>
        </Link>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-2xl font-bold">{formatPrice(price)}</p>
          {isOutOfStock && (
            <span className="rounded bg-red-100 px-2 py-1 text-xs text-red-800 animate-in fade-in duration-300">
              Out of Stock
            </span>
          )}
          {isLowStock && !isOutOfStock && (
            <span className="rounded border border-orange-300 bg-orange-100 px-2 py-1 text-xs text-orange-800 animate-in fade-in duration-300">
              Low Stock
            </span>
          )}
          {!isLowStock && !isOutOfStock && <p className="text-sm text-gray-600">{stock} in stock</p>}
        </div>
      </div>
      <div className="p-4 pt-0">
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-black px-4 py-2 text-white transition-all duration-200 hover:bg-gray-800 hover:shadow-md active:scale-95 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:hover:shadow-none disabled:active:scale-100"
        >
          <ShoppingCart className="h-4 w-4 transition-transform duration-200 group-hover:rotate-12" />
          {isOutOfStock ? "Out of Stock" : "Add to Cart"}
        </button>
      </div>
    </div>
  )
}
