"use client"

import { useNavigate } from "react-router-dom"
import CustomerLayout from "../layouts/CustomerLayout"
import CartItemCard from "../components/CartItemCard"
import CartSummary from "../components/CartSummary"
import { useCart } from "../context/CartContext"
import { ShoppingCart } from "lucide-react"

export default function CartPage() {
  const navigate = useNavigate()
  const { items, updateQuantity, removeFromCart, getTotalPrice } = useCart()

  const handleCheckout = () => {
    navigate("/checkout")
  }

  if (items.length === 0) {
    return (
      <CustomerLayout>
        <div className="mx-auto max-w-7xl px-4 py-16 text-center">
          <ShoppingCart className="mx-auto mb-4 h-16 w-16 text-gray-300" />
          <h2 className="mb-2 text-2xl font-bold">Your cart is empty</h2>
          <p className="mb-6 text-gray-600">Add some products to get started</p>
          <button
            onClick={() => navigate("/products")}
            className="rounded-md bg-black px-6 py-2 text-white hover:bg-gray-800"
          >
            Browse Products
          </button>
        </div>
      </CustomerLayout>
    )
  }

  return (
    <CustomerLayout>
      <div className="mx-auto max-w-7xl px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold">Shopping Cart</h1>

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="space-y-4 rounded-lg border bg-white p-6">
              {items.map((item) => (
                <CartItemCard key={item.id} item={item} onUpdateQuantity={updateQuantity} onRemove={removeFromCart} />
              ))}
            </div>
          </div>

          <div className="lg:col-span-1">
            <CartSummary total={getTotalPrice()} onCheckout={handleCheckout} />
          </div>
        </div>
      </div>
    </CustomerLayout>
  )
}
