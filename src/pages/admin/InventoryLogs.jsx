"use client"

import { useState, useEffect } from "react"
import { Search, Package } from "lucide-react"
import AdminLayout from "../../layouts/AdminLayout"
import inventoryService from "../../services/inventoryService"

export default function InventoryLogs() {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterAction, setFilterAction] = useState("all")

  useEffect(() => {
    const loadLogs = async () => {
      try {
        const { data } = await inventoryService.getLogs()
        setLogs(data || [])
      } catch (error) {
        console.error("Failed to load inventory logs:", error)
      } finally {
        setLoading(false)
      }
    }
    loadLogs()
  }, [])

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = log.product?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterAction === "all" || log.action === filterAction
    return matchesSearch && matchesFilter
  })

  const getActionBadge = (action) => {
    const styles = {
      add: "bg-green-100 text-green-800",
      remove: "bg-red-100 text-red-800",
      adjust: "bg-blue-100 text-blue-800",
    }
    return styles[action] || "bg-gray-100 text-gray-800"
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventory Logs</h1>

        {/* Filters */}
        <div className="bg-gray-50 rounded-lg shadow p-6 border">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by product name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
              />
            </div>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            >
              <option value="all">All Actions</option>
              <option value="add">Add</option>
              <option value="remove">Remove</option>
              <option value="adjust">Adjust</option>
            </select>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-gray-50 rounded-lg shadow p-6 border">
          <div className="bg-white rounded-lg border overflow-hidden">
            {loading ? (
              <div className="text-center py-16">
                <div className="text-gray-600">Loading logs...</div>
              </div>
            ) : filteredLogs.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Product</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Action</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Quantity</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Previous</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">New Stock</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Reason</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredLogs.map((log) => (
                      <tr key={log.id} className="border-b">
                        <td className="py-3 px-4 text-sm text-gray-900">{log.product?.name || "Unknown"}</td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block px-2 py-1 text-xs font-medium rounded ${getActionBadge(log.action)}`}
                          >
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-900">{log.quantity}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{log.previous_stock}</td>
                        <td className="py-3 px-4 text-sm text-gray-900 font-medium">{log.new_stock}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{log.reason || "-"}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {new Date(log.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-16">
                <Package className="h-16 w-16 mx-auto text-gray-300 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No inventory logs found</h3>
                <p className="text-gray-600">
                  {searchTerm || filterAction !== "all"
                    ? "Try adjusting your filters"
                    : "No inventory activities recorded yet"}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
