"use client"

import { CheckCircle, AlertCircle, Info, X } from "lucide-react"

export default function AlertBanner({ type = "info", message, onClose }) {
  const styles = {
    success: "bg-green-50 text-green-800 border-green-200",
    error: "bg-red-50 text-red-800 border-red-200",
    warning: "bg-yellow-50 text-yellow-800 border-yellow-200",
    info: "bg-blue-50 text-blue-800 border-blue-200",
  }

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertCircle,
    info: Info,
  }

  const Icon = icons[type]

  return (
    <div
      className={`flex items-center gap-3 p-4 border rounded-lg ${styles[type]} animate-in slide-in-from-top-4 fade-in duration-300`}
    >
      <Icon className="w-5 h-5 flex-shrink-0" />
      <p className="flex-1">{message}</p>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 hover:opacity-70 transition-all duration-200 hover:rotate-90"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  )
}
