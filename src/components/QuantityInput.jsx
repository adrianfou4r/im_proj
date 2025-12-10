"use client"

import { Minus, Plus } from "lucide-react"

export default function QuantityInput({ value, onChange, max, min = 1 }) {
  return (
    <div className="flex items-center gap-2 border rounded-md transition-shadow duration-200 hover:shadow-sm">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className="p-2 hover:bg-gray-100 transition-all duration-200 active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="px-4 font-medium min-w-[3rem] text-center">{value}</span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="p-2 hover:bg-gray-100 transition-all duration-200 active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}
