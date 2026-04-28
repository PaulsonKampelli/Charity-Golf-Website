import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'

export default async function CharityProfilePage({ params }: { params: { id: string } }) {
  const supabase = createClient()
  
  const { data: charity } = await supabase
    .from('charities')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!charity) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-[#0A1128] text-white font-dm-sans">
      {/* Hero Header */}
      <div className="relative h-[400px] w-full bg-gray-900">
        {charity.image_url ? (
          <Image 
            src={charity.image_url} 
            alt={charity.name} 
            fill 
            className="object-cover opacity-60"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#1a2d5c] to-[#0A1128]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1128] to-transparent" />
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-full max-w-7xl px-4">
          <Link href="/charities" className="text-green-500 font-bold mb-4 inline-block hover:text-green-400 transition-colors">← Back to Directory</Link>
          <h1 className="text-5xl md:text-7xl font-syne font-extrabold">{charity.name}</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-1 lg:grid-cols-3 gap-16">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-12">
          <section>
            <h2 className="text-3xl font-syne font-bold mb-6 text-green-500">About the Organization</h2>
            <p className="text-xl text-gray-300 leading-relaxed">
              {charity.description || 'This charity is dedicated to making a positive impact in our community. We are proud to support their mission through our platform.'}
            </p>
          </section>

          <section className="bg-[#121E3B] p-8 rounded-3xl border border-gray-800">
            <h3 className="text-2xl font-syne font-bold mb-4">Upcoming Events</h3>
            <div className="space-y-4">
              <div className="p-4 bg-[#0A1128] border border-gray-700 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="font-bold">Annual Charity Golf Day</p>
                  <p className="text-sm text-gray-400">June 15, 2026 • Pine Ridge Golf Club</p>
                </div>
                <button className="text-green-500 font-bold hover:text-green-400 transition-colors">Register →</button>
              </div>
              <p className="text-sm text-gray-500 italic text-center">More events coming soon...</p>
            </div>
          </section>
        </div>

        {/* Sidebar / CTA */}
        <div className="space-y-8">
          <div className="bg-gradient-to-b from-[#1a2d5c] to-[#121E3B] p-8 rounded-[2rem] border border-green-500/30 shadow-2xl sticky top-24">
            <h3 className="text-2xl font-syne font-bold mb-4">Support this Cause</h3>
            <p className="text-gray-300 mb-8 leading-relaxed">
              Select {charity.name} as your designated charity to ensure at least 10% of your subscription goes directly to them.
            </p>
            <div className="space-y-4">
              <Link href="/pricing" className="block w-full text-center bg-green-500 hover:bg-green-400 text-black font-bold py-4 rounded-xl transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                Subscribe & Support
              </Link>
              <button className="block w-full text-center bg-transparent border border-gray-600 hover:border-gray-400 text-white font-bold py-4 rounded-xl transition-all">
                One-off Donation
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
