"use client"

import { Minus, Plus, X } from "lucide-react"
import { formatPrice } from "../lib/utils"

export default function CartItemCard({ item, onUpdateQuantity, onRemove }) {
  return (
    <div className="flex gap-4 border-b pb-4 animate-in fade-in slide-in-from-left duration-300">
      <div className="w-24 h-24 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
        <img
          src={item.image || "/placeholder.svg"}
          alt={item.name}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
        />
      </div>
      <div className="flex-1">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="font-semibold">{item.name}</h3>
            <p className="text-sm text-gray-600">{item.category}</p>
          </div>
          <button
            onClick={() => onRemove(item.id)}
            className="text-gray-400 hover:text-red-600 transition-all duration-200 hover:scale-110 hover:rotate-90"
            aria-label="Remove item"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2 border rounded-md">
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              className="p-2 hover:bg-gray-100 transition-all duration-200 active:scale-90"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="px-3 font-medium">{item.quantity}</span>
            <button
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              disabled={item.quantity >= item.stock}
              className="p-2 hover:bg-gray-100 transition-all duration-200 active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <p className="font-bold text-lg">{formatPrice(item.price * item.quantity)}</p>
        </div>
      </div>
    </div>
  )
}
