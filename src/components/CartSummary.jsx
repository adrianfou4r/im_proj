"use client"

import { formatPrice } from "../lib/utils"

export default function CartSummary({ total, onCheckout }) {
  const shipping = 0
  const finalTotal = total + shipping

  return (
    <div className="border rounded-lg p-6 bg-white sticky top-20 animate-in fade-in slide-in-from-right duration-300">
      <h2 className="text-xl font-bold mb-4">Order Summary</h2>
      <div className="space-y-2 mb-4">
        <div className="flex justify-between">
          <span className="text-gray-600">Subtotal</span>
          <span className="font-medium">{formatPrice(total)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-600">Shipping</span>
          <span className="font-medium">{shipping === 0 ? "FREE" : formatPrice(shipping)}</span>
        </div>
        <div className="border-t pt-2 flex justify-between text-lg font-bold">
          <span>Total</span>
          <span>{formatPrice(finalTotal)}</span>
        </div>
      </div>
      <button
        onClick={onCheckout}
        className="w-full px-4 py-3 bg-black text-white rounded-md hover:bg-gray-800 transition-all duration-200 hover:shadow-md active:scale-95 font-medium"
      >
        Proceed to Checkout
      </button>
    </div>
  )
}
