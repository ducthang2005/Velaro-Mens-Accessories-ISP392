import React from 'react'

export default function HomePage() {
  const role = localStorage.getItem('role')

  return (
    <div className="min-h-screen">

      {/* Hero Section */}
      <section className="bg-gray-900 text-white py-32">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-5xl font-bold mb-6">
            Premium Men's Accessories
          </h2>

          <p className="text-xl mb-8">
            Elevate your style with Velaro.
          </p>

          <button className="bg-white text-black px-6 py-3 rounded-lg font-semibold">
            Shop Now
          </button>
        </div>
      </section>

      {/* Role Test */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <p>
          Current Role:
          <span className="font-bold ml-2">
            {role || 'Guest'}
          </span>
        </p>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <h3 className="text-3xl font-bold mb-8">
          Categories
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="border rounded-lg p-8 text-center">Wallets</div>
          <div className="border rounded-lg p-8 text-center">Belts</div>
          <div className="border rounded-lg p-8 text-center">Watches</div>
          <div className="border rounded-lg p-8 text-center">Bags</div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-7xl mx-auto px-6">
          <h3 className="text-3xl font-bold mb-8">
            Featured Products
          </h3>

          <div className="grid md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="bg-white rounded-lg shadow p-4"
              >
                <div className="h-48 bg-gray-200 rounded mb-4"></div>

                <h4 className="font-semibold">
                  Product {item}
                </h4>

                <p className="text-gray-500">
                  $99.99
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white text-center py-6 mt-12">
        © 2026 Velaro
      </footer>

    </div>
  )
}