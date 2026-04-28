'use client'

import { useState } from 'react'


export default function PricingPage() {
  const [loading, setLoading] = useState<'monthly' | 'yearly' | null>(null)

  const handleCheckout = async (plan: 'monthly' | 'yearly') => {
    setLoading(plan)
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan }),
    })
    const { url, error } = await res.json()

    if (error) {
      alert(error)
      setLoading(null)
      return
    }

    if (url) {
      window.location.href = url
    }
  }

  return (
    <div className="min-h-screen bg-[#0A1128] py-24 px-4 font-dm-sans text-white">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-5xl md:text-6xl font-syne font-extrabold text-white mb-6">
          Play. Win. <span className="text-green-500">Give Back.</span>
        </h1>
        <p className="text-xl text-gray-400 mb-16 max-w-2xl mx-auto">
          Choose a subscription plan to enter our monthly draws. Up to 50% of the prize pool goes directly to your chosen charity.
        </p>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto text-left">
          {/* Monthly Plan */}
          <div className="bg-[#121E3B] border border-gray-800 rounded-3xl p-8 hover:border-green-500/50 transition-colors shadow-2xl relative">
            <h2 className="text-2xl font-bold mb-2">Monthly</h2>
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-5xl font-syne font-bold">$19</span>
              <span className="text-gray-400">/ month</span>
            </div>
            <ul className="space-y-4 mb-8 text-gray-300">
              <li className="flex items-center gap-3">
                <span className="text-green-500">✓</span> Enter 5 scores monthly
              </li>
              <li className="flex items-center gap-3">
                <span className="text-green-500">✓</span> Direct charity contributions
              </li>
              <li className="flex items-center gap-3">
                <span className="text-green-500">✓</span> Access to Jackpot draws
              </li>
            </ul>
            <button
              onClick={() => handleCheckout('monthly')}
              disabled={loading !== null}
              className="w-full bg-[#0A1128] hover:bg-gray-800 border border-gray-700 text-white font-bold py-4 rounded-xl transition-all"
            >
              {loading === 'monthly' ? 'Processing...' : 'Subscribe Monthly'}
            </button>
          </div>

          {/* Yearly Plan */}
          <div className="bg-gradient-to-b from-[#1a2d5c] to-[#121E3B] border border-green-500/50 rounded-3xl p-8 shadow-2xl relative transform md:-translate-y-4">
            <div className="absolute top-0 right-8 transform -translate-y-1/2">
              <span className="bg-green-500 text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">Most Popular</span>
            </div>
            <h2 className="text-2xl font-bold mb-2 text-green-400">Yearly</h2>
            <div className="flex items-baseline gap-2 mb-6">
              <span className="text-5xl font-syne font-bold">$190</span>
              <span className="text-gray-400">/ year</span>
            </div>
            <ul className="space-y-4 mb-8 text-gray-200">
              <li className="flex items-center gap-3">
                <span className="text-green-400">✓</span> Save $38 annually
              </li>
              <li className="flex items-center gap-3">
                <span className="text-green-400">✓</span> Enter 5 scores monthly
              </li>
              <li className="flex items-center gap-3">
                <span className="text-green-400">✓</span> Maximum charity impact
              </li>
            </ul>
            <button
              onClick={() => handleCheckout('yearly')}
              disabled={loading !== null}
              className="w-full bg-green-500 hover:bg-green-400 text-black font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]"
            >
              {loading === 'yearly' ? 'Processing...' : 'Subscribe Yearly'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
