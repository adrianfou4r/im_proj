"use client"

import { useParams, useNavigate } from "react-router-dom"
import CustomerLayout from "../layouts/CustomerLayout"
import { useAuth } from "../context/AuthContext"
import orderService from "../services/orderService"
import { formatPrice } from "../lib/utils"
import { ArrowLeft, Package, CheckCircle, Clock, XCircle } from "lucide-react"
import { useState, useEffect } from "react"

export default function OrderDetailsPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrder = async () => {
      if (!user) {
        navigate("/login")
        return
      }

      setLoading(true)
      const { data, error } = await orderService.getById(orderId)
      if (!error && data) {
        setOrder(data)
      }
      setLoading(false)
    }

    fetchOrder()
  }, [orderId, user, navigate])

  if (!user) {
    return null
  }

  if (loading) {
    return (
      <CustomerLayout>
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <p className="text-gray-600">Loading order details...</p>
        </div>
      </CustomerLayout>
    )
  }

  if (!order) {
    return (
      <CustomerLayout>
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <Package className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold mb-2">Order not found</h2>
          <p className="text-gray-600 mb-6">The order you're looking for doesn't exist</p>
          <button
            onClick={() => navigate("/orders")}
            className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800"
          >
            Back to Orders
          </button>
        </div>
      </CustomerLayout>
    )
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock className="h-6 w-6 text-yellow-600" />
      case "confirmed":
        return <CheckCircle className="h-6 w-6 text-blue-600" />
      case "completed":
        return <CheckCircle className="h-6 w-6 text-green-600" />
      case "cancelled":
        return <XCircle className="h-6 w-6 text-red-600" />
      default:
        return <Package className="h-6 w-6 text-gray-600" />
    }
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

  return (
    <CustomerLayout>
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/orders")}
          className="flex items-center gap-2 text-gray-600 hover:text-black mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Orders
        </button>

        <div className="bg-white border rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              {getStatusIcon(order.status)}
              <div>
                <h1 className="text-2xl font-bold">Order {order.id}</h1>
                <p className="text-gray-600 text-sm">Placed on {new Date(order.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <h2 className="font-semibold mb-2">Customer Information</h2>
              <p className="text-gray-600 text-sm">{order.customer_name}</p>
              <p className="text-gray-600 text-sm">{order.customer_email}</p>
            </div>
          </div>

          <div className="border-t pt-6">
            <h2 className="font-semibold mb-4">Order Items</h2>
            <div className="space-y-4">
              {order.order_items?.map((item, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium">{item.product_name}</p>
                    <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                  </div>
                  <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-6 mt-6">
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h2 className="font-semibold mb-2">Status Timeline</h2>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Order Placed - {new Date(order.created_at).toLocaleString()}</span>
            </div>
            {order.status !== "pending" && (
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Order Confirmed</span>
              </div>
            )}
            {order.status === "completed" && (
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>Order Completed</span>
              </div>
            )}
            {order.status === "cancelled" && (
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-600" />
                <span>Order Cancelled</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </CustomerLayout>
  )
}
