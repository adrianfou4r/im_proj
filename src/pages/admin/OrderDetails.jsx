"use client"

import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Package, User, Mail, CreditCard, MapPin, Phone } from "lucide-react"
import AdminLayout from "../../layouts/AdminLayout"
import AlertBanner from "../../components/admin/AlertBanner"
import orderService from "../../services/orderService"

export default function OrderDetails() {
  const navigate = useNavigate()
  const { orderId } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState("")
  const [alert, setAlert] = useState(null)

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const data = await orderService.getOrderById(orderId)
        if (data) {
          setOrder(data)
          setStatus(data.status)
        }
      } catch (error) {
        setAlert({ type: "error", message: "Failed to load order" })
      } finally {
        setLoading(false)
      }
    }
    loadOrder()
  }, [orderId])

  const handleUpdateStatus = async () => {
    try {
      await orderService.updateStatus(orderId, status)
      setOrder({ ...order, status })
      setAlert({ type: "success", message: "Order status updated successfully!" })
      setTimeout(() => setAlert(null), 3000)
    } catch (error) {
      setAlert({ type: "error", message: error.message || "Failed to update status" })
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600">Loading order...</div>
        </div>
      </AdminLayout>
    )
  }

  if (!order) {
    return (
      <AdminLayout>
        <div className="text-center py-16">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Order not found</h3>
          <button onClick={() => navigate("/admin/orders")} className="text-black hover:underline">
            Back to orders
          </button>
        </div>
      </AdminLayout>
    )
  }

  const getStatusBadge = (status) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 border border-yellow-200",
      processing: "bg-blue-100 text-blue-800 border border-blue-200",
      shipped: "bg-purple-100 text-purple-800 border border-purple-200",
      delivered: "bg-green-100 text-green-800 border border-green-200",
      cancelled: "bg-red-100 text-red-800 border border-red-200",
    }
    return styles[status] || "bg-gray-100 text-gray-800 border border-gray-200"
  }

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/admin/orders")}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order #{order.id.slice(0, 8)}</h1>
              <p className="text-sm text-gray-600 mt-1">
                Placed on{" "}
                {new Date(order.created_at).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          </div>
          <span
            className={`px-4 py-2 text-sm font-semibold rounded-lg ${getStatusBadge(order.status)} uppercase tracking-wide`}
          >
            {order.status}
          </span>
        </div>

        {alert && <AlertBanner type={alert.type} message={alert.message} />}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Order details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-gray-700" />
                  <h2 className="text-lg font-semibold text-gray-900">Order Items</h2>
                  <span className="ml-auto text-sm text-gray-600">
                    {order.items?.length || 0} {(order.items?.length || 0) === 1 ? "item" : "items"}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {order.items?.map((item, index) => (
                    <div key={index} className="flex items-start gap-4 pb-4 border-b last:border-b-0 last:pb-0">
                      <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Package className="w-8 h-8 text-gray-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900">{item.product_name}</h3>
                        <p className="text-sm text-gray-600 mt-1">SKU: {item.product_sku}</p>
                        <p className="text-sm text-gray-600">
                          ₱{item.price.toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">₱{item.subtotal.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-6 border-t space-y-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Subtotal</span>
                    <span>₱{order.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Shipping</span>
                    <span>₱{order.shipping_fee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t">
                    <span>Total</span>
                    <span>₱{order.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right column - Customer & status */}
          <div className="space-y-6">
            {/* Customer Information */}
            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <div className="flex items-center gap-2">
                  <User className="w-5 h-5 text-gray-700" />
                  <h2 className="text-lg font-semibold text-gray-900">Customer</h2>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <User className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Name</p>
                    <p className="font-medium text-gray-900 mt-1">{order.customer_name}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Email</p>
                    <p className="text-gray-900 mt-1 break-all">{order.customer_email}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Phone</p>
                    <p className="text-gray-900 mt-1">{order.customer_phone}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">Shipping Address</p>
                    <p className="text-gray-900 mt-1">{order.customer_address}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-gray-700" />
                  <h2 className="text-lg font-semibold text-gray-900">Payment</h2>
                </div>
              </div>
              <div className="p-6 space-y-3">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Method</p>
                  <p className="font-medium text-gray-900 mt-1">{order.payment_method.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Status</p>
                  <span className="inline-block px-2 py-1 text-xs font-medium rounded bg-green-100 text-green-800 border border-green-200 mt-1">
                    Paid
                  </span>
                </div>
              </div>
            </div>

            {/* Update Status */}
            <div className="bg-white rounded-lg shadow border">
              <div className="px-6 py-4 border-b">
                <h2 className="text-lg font-semibold text-gray-900">Update Status</h2>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Order Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <button
                  onClick={handleUpdateStatus}
                  className="w-full px-6 py-2.5 bg-black text-white rounded-lg hover:bg-gray-800 font-medium transition-colors"
                >
                  Update Status
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
