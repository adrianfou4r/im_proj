"use client"

import { useNavigate } from "react-router-dom"
import CustomerLayout from "../layouts/CustomerLayout"
import { useAuth } from "../context/AuthContext"
import orderService from "../services/orderService"
import { formatPrice } from "../lib/utils"
import { Package, ChevronRight } from "lucide-react"
import { useState, useEffect } from "react"

export default function OrderHistoryPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) {
        navigate("/login")
        return
      }

      setLoading(true)
      try {
        const { data, error } = await orderService.getMyOrders()
        if (error) {
          console.error("Error fetching orders:", error)
        } else if (data) {
          setOrders(data)
        }
      } catch (err) {
        console.error("Error fetching orders:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [user, navigate])

  if (!user) {
    return null
  }

  if (loading) {
    return (
      <CustomerLayout>
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </CustomerLayout>
    )
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "confirmed":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (orders.length === 0) {
    return (
      <CustomerLayout>
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold mb-2">No orders yet</h2>
          <p className="text-gray-600 mb-6">Start shopping to see your order history</p>
          <button
            onClick={() => navigate("/products")}
            className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800"
          >
            Browse Products
          </button>
        </div>
      </CustomerLayout>
    )
  }

  return (
    <CustomerLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8 animate-in fade-in slide-in-from-top duration-500">Order History</h1>

        <div className="space-y-4">
          {orders.map((order, index) => (
            <div
              key={order.id}
              onClick={() => navigate(`/orders/${order.id}`)}
              className="bg-white border rounded-lg p-6 hover:shadow-md transition-all duration-300 cursor-pointer hover:-translate-y-1 animate-in fade-in slide-in-from-bottom"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-600">Order ID</p>
                  <p className="font-semibold">{order.id}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Items</p>
                {order.order_items?.map((item, itemIndex) => (
                  <p key={itemIndex} className="text-sm">
                    {item.product_name} × {item.quantity}
                  </p>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="text-xl font-bold">{formatPrice(order.total)}</p>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  {new Date(order.created_at).toLocaleDateString()}
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CustomerLayout>
  )
}
