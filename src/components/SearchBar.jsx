"use client"

import { Search } from "lucide-react"

export default function SearchBar({ value, onChange, placeholder = "Search products..." }) {
  return (
    <div className="relative w-full">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 transition-colors duration-200 peer-focus:text-black" />
      <input
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="peer w-full pl-9 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black transition-all duration-200 focus:shadow-md"
      />
    </div>
  )
}
