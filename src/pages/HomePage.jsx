"use client"

import { Link } from "react-router-dom"
import { useState, useEffect } from "react"
import CustomerLayout from "../layouts/CustomerLayout"
import ProductCard from "../components/ProductCard"
import { productService } from "../services/productService"
import categoryService from "../services/categoryService"
import { ArrowRight, Shield, Truck, Wrench } from "lucide-react"

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)

  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        const products = await productService.getProducts({ limit: 4 })
        setFeaturedProducts(products)
      } catch (error) {
        console.error("Error fetching featured products:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchFeaturedProducts()
  }, [])

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data, error } = await categoryService.getAll()
        if (error) {
          console.error("Error fetching categories:", error)
        } else {
          setCategories(data || [])
        }
      } catch (error) {
        console.error("Error fetching categories:", error)
      } finally {
        setCategoriesLoading(false)
      }
    }

    fetchCategories()
  }, [])

  return (
    <CustomerLayout>
      {/* Hero Section */}
      <section className="bg-gray-50 py-16 md:py-24 animate-in fade-in duration-700">
        <div className="mx-auto max-w-7xl px-4">
          <div className="max-w-3xl">
            <h1 className="mb-6 text-4xl font-bold md:text-5xl lg:text-6xl animate-in slide-in-from-left duration-700">
              Quality Motor Parts for Your Unit
            </h1>
            <p className="mb-8 text-lg text-gray-600 md:text-xl animate-in slide-in-from-left duration-700 delay-100">
              Discover premium motor parts and accessories from trusted brands. Fast shipping and expert support.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row animate-in slide-in-from-left duration-700 delay-200">
              <Link
                to="/products"
                className="px-6 py-3 bg-black text-white rounded-md hover:bg-gray-800 transition-all duration-200 hover:shadow-md active:scale-95 font-medium text-center flex items-center justify-center gap-2"
              >
                Shop Now
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </Link>
              <Link
                to="/products"
                className="px-6 py-3 border border-black rounded-md hover:bg-gray-50 transition-all duration-200 hover:shadow-sm font-medium text-center"
              >
                Browse Catalog
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-2">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 transition-all duration-300 hover:bg-gray-200 hover:rotate-6">
                <Shield className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Quality Guaranteed</h3>
              <p className="text-sm text-gray-600">
                All products are sourced from trusted manufacturers with warranty coverage
              </p>
            </div>
            <div className="flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-2">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 transition-all duration-300 hover:bg-gray-200 hover:rotate-6">
                <Truck className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Fast Delivery</h3>
              <p className="text-sm text-gray-600">Quick and reliable shipping to get your parts when you need them</p>
            </div>
            <div className="flex flex-col items-center text-center transition-transform duration-300 hover:-translate-y-2">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 transition-all duration-300 hover:bg-gray-200 hover:rotate-6">
                <Wrench className="h-6 w-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">Expert Support</h3>
              <p className="text-sm text-gray-600">
                Our team is ready to help you find the right parts for your vehicle
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold mb-2">Featured Products</h2>
              <p className="text-gray-600">Popular items from our catalog</p>
            </div>
            <Link
              to="/products"
              className="px-4 py-2 border border-black rounded-md hover:bg-gray-50 transition-colors font-medium flex items-center gap-2"
            >
              View All
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {loading ? (
            <div className="text-center py-16">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
              <p className="mt-4 text-gray-600">Loading products...</p>
            </div>
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} {...product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-gray-600">No featured products available at the moment.</p>
              <Link
                to="/products"
                className="inline-block mt-4 px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors"
              >
                Browse All Products
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Categories Preview */}
      <section className="py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="mb-8 text-center text-3xl font-bold">Shop by Category</h2>
          {categoriesLoading ? (
            <div className="text-center py-8">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
              <p className="mt-4 text-gray-600">Loading categories...</p>
            </div>
          ) : categories.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/products?category=${category.slug || category.name.toLowerCase()}`}
                  className="border rounded-lg p-6 text-center hover:bg-gray-50 hover:border-black transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <h3 className="font-semibold">{category.name}</h3>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600">No categories available at the moment.</p>
            </div>
          )}
        </div>
      </section>
    </CustomerLayout>
  )
}
