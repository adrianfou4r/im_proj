"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import CustomerLayout from "../layouts/CustomerLayout"
import { useCart } from "../context/CartContext"
import { useAuth } from "../context/AuthContext"
import { orderService } from "../services/orderService"
import { profileService } from "../services/profileService"
import { formatPrice } from "../lib/utils"
import { CreditCard, ShoppingCart } from "lucide-react"

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { items, getTotalPrice, clearCart } = useCart()
  const { user } = useAuth()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [loadingProfile, setLoadingProfile] = useState(true)

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
  })

  useEffect(() => {
    const fetchProfile = async () => {
      if (user?.id) {
        try {
          const profile = await profileService.getProfile(user.id)
          setFormData({
            fullName: profile.full_name || "",
            email: profile.email || user.email || "",
            phone: profile.phone || "",
            address: profile.address || "",
            city: "",
            zipCode: "",
          })
        } catch (err) {
          console.error("Error fetching profile:", err)
        } finally {
          setLoadingProfile(false)
        }
      } else {
        setLoadingProfile(false)
      }
    }

    fetchProfile()
  }, [user])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const orderData = {
        customer_name: formData.fullName,
        customer_email: formData.email,
        customer_phone: formData.phone,
        customer_address: `${formData.address}, ${formData.city}, ${formData.zipCode}`,
        payment_method: "gcash",
        items: items.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
          price: item.price,
        })),
      }

      const order = await orderService.createOrder(orderData)
      clearCart()
      navigate(`/order-confirmation/${order.id}`)
    } catch (err) {
      console.error("Error creating order:", err)
      setError(err.message || "Failed to create order. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <CustomerLayout>
        <div className="mx-auto max-w-7xl px-4 py-16 text-center">
          <ShoppingCart className="mx-auto mb-4 h-16 w-16 text-gray-300" />
          <h2 className="mb-2 text-2xl font-bold">Your cart is empty</h2>
          <p className="mb-6 text-gray-600">Add some products before checking out</p>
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
        <h1 className="mb-8 text-3xl font-bold">Checkout</h1>

        {error && <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-md">{error}</div>}

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="rounded-lg border bg-white p-6">
                <h2 className="mb-4 text-xl font-semibold">Customer Information</h2>
                {loadingProfile ? (
                  <div className="text-center py-8 text-gray-500">Loading your information...</div>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium mb-2">Full Name</label>
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-black focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-black focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Phone</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-black focus:outline-none"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium mb-2">Address</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-black focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">City</label>
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-black focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">ZIP Code</label>
                      <input
                        type="text"
                        name="zipCode"
                        value={formData.zipCode}
                        onChange={handleChange}
                        required
                        className="w-full px-4 py-2 border rounded-md focus:ring-2 focus:ring-black focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-lg border bg-white p-6">
                <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold">
                  <CreditCard className="h-5 w-5" />
                  Payment Method
                </h2>
                <div className="rounded-lg border bg-gray-50 p-4">
                  <p className="mb-2 font-medium">GCash Payment</p>
                  <p className="text-sm text-gray-600">
                    You will receive payment instructions after placing your order.
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || loadingProfile}
                className="w-full rounded-md bg-black px-6 py-3 font-medium text-white transition-colors hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? "Processing..." : "Place Order"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-20 rounded-lg border bg-white p-6">
              <h2 className="text-xl font-semibold mb-4">Order Summary</h2>
              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(getTotalPrice())}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">FREE</span>
                </div>
                <div className="border-t pt-2 flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span>{formatPrice(getTotalPrice())}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  )
}
