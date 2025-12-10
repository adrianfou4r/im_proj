"use client"

import { Package, ShoppingCart, AlertTriangle, TrendingUp } from "lucide-react"
import AdminLayout from "../../layouts/AdminLayout"
import StatsCard from "../../components/admin/StatsCard"
import { useState, useEffect } from "react"
import productService from "../../services/productService"
import orderService from "../../services/orderService"

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    lowStockItems: 0,
    pendingOrders: 0,
  })
  const [lowStockProducts, setLowStockProducts] = useState([])
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const LOW_STOCK_THRESHOLD = 10

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true)

      try {
        // Fetch products
        const products = await productService.getProducts()
        const lowStock = products?.filter((p) => p.stock < LOW_STOCK_THRESHOLD) || []

        // Fetch orders
        const orders = await orderService.getAllOrders()
        const pending = orders?.filter((o) => o.status === "pending") || []
        const recent = orders?.slice(0, 5) || []

        setStats({
          totalProducts: products?.length || 0,
          totalOrders: orders?.length || 0,
          lowStockItems: lowStock.length,
          pendingOrders: pending.length,
        })
        setLowStockProducts(lowStock)
        setRecentOrders(recent)
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Products" value={stats.totalProducts} icon={Package} />
          <StatsCard title="Total Orders" value={stats.totalOrders} icon={ShoppingCart} />
          <StatsCard title="Low Stock Items" value={stats.lowStockItems} icon={AlertTriangle} />
          <StatsCard title="Pending Orders" value={stats.pendingOrders} icon={TrendingUp} />
        </div>

        {/* Low Stock Widget */}
        {stats.lowStockItems > 0 && (
          <div className="rounded-lg border bg-gray-50 p-6 shadow">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">Low Stock Alert</h2>
            <div className="space-y-3">
              {lowStockProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-200"
                >
                  <div>
                    <p className="font-medium text-gray-900">{product.name}</p>
                    <p className="text-sm text-gray-600">Category: {product.categories?.name || product.category_id}</p>
                  </div>
                  <span className="text-red-600 font-semibold">{product.stock} left</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Orders */}
        <div className="rounded-lg border bg-gray-50 p-6 shadow">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Recent Orders</h2>
          {recentOrders.length > 0 ? (
            <div className="overflow-x-auto bg-white rounded-lg border">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Order ID</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Customer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Total</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="border-b">
                      <td className="py-3 px-4 text-sm text-gray-900">{order.id}</td>
                      <td className="py-3 px-4 text-sm text-gray-900">{order.customer_name}</td>
                      <td className="py-3 px-4 text-sm text-gray-900">₱{order.total.toFixed(2)}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-1 text-xs font-medium rounded ${
                            order.status === "completed"
                              ? "bg-green-100 text-green-800"
                              : order.status === "pending"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-lg border">
              <ShoppingCart className="h-12 w-12 mx-auto text-gray-300 mb-3" />
              <p className="text-gray-600">No orders yet</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
