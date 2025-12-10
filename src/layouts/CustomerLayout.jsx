"use client"

import { useState } from "react"
import { Link } from "react-router-dom"
import { ShoppingCart, User, Menu, X } from "lucide-react"
import { useCart } from "../context/CartContext"
import { useAuth } from "../context/AuthContext"

export default function CustomerLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { cartCount } = useCart()
  const { user } = useAuth()

  return (
    <div className="flex min-h-screen flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b bg-white shadow-sm">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-semibold transition-transform duration-200 hover:scale-105"
          >
            <img
                src="/settings.png"
                alt="Nangan Motor Parts Logo"
                className="h-7 w-7 object-contain"
              />
            <span>Nangan Motor Parts</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-6 md:flex">
            <Link to="/products" className="text-sm font-medium hover:text-gray-900 transition-colors duration-200">
              Products
            </Link>
            <Link
              to="/cart"
              className="flex items-center gap-2 text-sm font-medium hover:text-gray-900 transition-colors duration-200 relative"
            >
              <ShoppingCart className="h-5 w-5" />
              Cart
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-black text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-in fade-in zoom-in duration-300">
                  {cartCount}
                </span>
              )}
            </Link>
            {user ? (
              <Link
                to="/profile"
                className="flex items-center gap-2 text-sm font-medium hover:text-gray-900 transition-all duration-200 hover:translate-x-0.5"
              >
                <User className="h-4 w-4" />
                {user.name}
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 bg-black text-white rounded-md text-sm font-medium hover:bg-gray-800 transition-all duration-200 hover:shadow-md transform hover:-translate-y-0.5"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden transition-transform duration-200 hover:scale-110"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </nav>

        <div
          className={`overflow-hidden border-t bg-white md:hidden transition-all duration-300 ease-in-out ${
            mobileMenuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4">
            <Link
              to="/products"
              className="text-sm font-medium hover:text-gray-900 transition-all duration-200 hover:translate-x-1"
              onClick={() => setMobileMenuOpen(false)}
            >
              Products
            </Link>
            <Link
              to="/cart"
              className="flex items-center gap-2 text-sm font-medium hover:text-gray-900 transition-all duration-200 hover:translate-x-1"
              onClick={() => setMobileMenuOpen(false)}
            >
              <ShoppingCart className="h-5 w-5" />
              Cart {cartCount > 0 && `(${cartCount})`}
            </Link>
            {user ? (
              <Link
                to="/profile"
                className="flex items-center gap-2 text-sm font-medium hover:text-gray-900 transition-all duration-200 hover:translate-x-1"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-4 w-4" />
                {user.name}
              </Link>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 bg-black text-white rounded-md text-sm font-medium text-center transition-all duration-200 hover:bg-gray-800"
                onClick={() => setMobileMenuOpen(false)}
              >
                Login
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t bg-gray-50">
        <div className="mx-auto max-w-7xl px-4 py-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <h3 className="font-semibold mb-4">About Us</h3>
              <p className="text-sm text-gray-600">
                Nangan Motor Parts is your trusted source for quality motor parts and accessories.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link to="/products" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Products
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Shopping Cart
                  </Link>
                </li>
                <li>
                  <Link to="/orders" className="text-gray-600 hover:text-gray-900 transition-colors">
                    Order History
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="text-gray-600 hover:text-gray-900 transition-colors">
                    My Account
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Call me When You Need Me</h3>
              <p className="text-sm text-gray-600">
                Email: support@nanganmotorparts.com
                <br />
                Phone: (+63) 9532132398
              </p>
            </div>
          </div>
          <div className="mt-8 border-t pt-8 text-center text-sm text-gray-600">
            © {new Date().getFullYear()} Nangan Motor Parts. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
