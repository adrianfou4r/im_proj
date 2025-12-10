"use client"

import { useParams, useNavigate } from "react-router-dom"
import CustomerLayout from "../layouts/CustomerLayout"
import { CheckCircle } from "lucide-react"

export default function OrderConfirmationPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()

  return (
    <CustomerLayout>
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white border rounded-lg p-8 text-center">
          <CheckCircle className="h-16 w-16 mx-auto text-green-600 mb-4" />
          <h1 className="text-3xl font-bold mb-2">Order Confirmed!</h1>
          <p className="text-gray-600 mb-6">Thank you for your order. We've received it and will process it shortly.</p>

          <div className="bg-gray-50 border rounded-lg p-6 mb-6">
            <p className="text-sm text-gray-600 mb-2">Order ID</p>
            <p className="text-2xl font-bold">{orderId}</p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6 text-left">
            <h2 className="font-semibold mb-2">GCash Payment Instructions</h2>
            <ol className="text-sm text-gray-700 space-y-2 list-decimal list-inside">
              <li>Open your GCash app</li>
              <li>Go to Send Money and enter the merchant number: 0917-123-4567</li>
              <li>Enter the order amount shown in your order confirmation email</li>
              <li>Include your Order ID ({orderId}) in the message</li>
              <li>Take a screenshot of the payment confirmation and send it to orders@nangan.com</li>
            </ol>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => navigate("/orders")}
              className="w-full px-6 py-3 bg-black text-white rounded-md hover:bg-gray-800 transition-colors"
            >
              View My Orders
            </button>
            <button
              onClick={() => navigate("/products")}
              className="w-full px-6 py-3 border border-black text-black rounded-md hover:bg-gray-50 transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </CustomerLayout>
  )
}
