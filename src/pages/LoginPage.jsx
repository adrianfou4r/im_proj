"use client"

import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import CustomerLayout from "../layouts/CustomerLayout"
import { useAuth } from "../context/AuthContext"
import { LogIn } from "lucide-react"

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [formData, setFormData] = useState({ username: "", password: "" })
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)
    try {
      const email = formData.username.includes("@")
        ? formData.username
        : `${formData.username.toLowerCase()}@nangan.com`
      await login(email, formData.password)
      navigate("/")
    } catch (err) {
      setError(err.message || "Invalid username or password")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <CustomerLayout>
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white border rounded-lg p-8 animate-in fade-in slide-in-from-bottom duration-500">
          <div className="text-center mb-6">
            <div className="inline-block animate-in zoom-in duration-300">
              <img src="/settings.png" alt="Nangan Motor Parts Logo" className="h-12 w-12 mx-auto object-contain mb-3" />
            </div>
            <h1 className="text-2xl font-bold">Login</h1>
            <p className="text-gray-600 mt-2">Welcome back to Nangan Motor Parts</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md mb-4 text-sm animate-in slide-in-from-top fade-in duration-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Username</label>
              <input
                type="text"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-black focus:outline-none transition-all duration-200 focus:shadow-md"
                placeholder="bob or bob@nangan.com"
              />
              <p className="text-xs text-gray-500 mt-1">Enter your username (with or without @nangan.com)</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-black focus:outline-none transition-all duration-200 focus:shadow-md"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full px-6 py-3 bg-black text-white rounded-md hover:bg-gray-800 transition-all duration-200 hover:shadow-md active:scale-95 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-600 mt-6">
            Don't have an account?{" "}
            <Link to="/register" className="text-black font-medium hover:underline transition-all duration-200">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </CustomerLayout>
  )
}
