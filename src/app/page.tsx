import Link from 'next/link'
import Image from 'next/image'
import { createClient } from '@/utils/supabase/server'

export default async function Home() {
  const supabase = createClient()
  
  // Fetch featured charity
  const { data: featuredCharity } = await supabase
    .from('charities')
    .select('*')
    .eq('is_featured', true)
    .limit(1)
    .single()

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative py-32 overflow-hidden bg-[#0A1128]">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl overflow-hidden pointer-events-none">
          <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-green-500/10 blur-[120px]"></div>
          <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-blue-500/10 blur-[150px]"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 text-center z-10">
          <h1 className="text-5xl md:text-7xl font-syne font-extrabold text-white mb-6 tracking-tight leading-tight">
            Turn Your Best Scores <br/> Into <span className="text-green-500">Charitable Impact.</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            Enter your monthly Stableford scores. Match the draw numbers. Win the Jackpot. Up to 50% of the prize pool goes directly to causes you care about.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Link href="/pricing" className="bg-green-500 hover:bg-green-400 text-black text-lg px-8 py-4 rounded-full font-bold transition-all shadow-[0_0_20px_rgba(34,197,94,0.4)] w-full sm:w-auto">
              Start Playing
            </Link>
            <Link href="/charities" className="bg-transparent border border-gray-600 hover:border-gray-400 hover:bg-gray-800 text-white text-lg px-8 py-4 rounded-full font-semibold transition-all w-full sm:w-auto">
              Explore Charities
            </Link>
          </div>
        </div>

        {/* Impact Stats */}
        <div className="relative max-w-7xl mx-auto px-4 z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-16 mt-12 border-y border-gray-800/50">
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-syne font-bold text-green-500">$1.2M+</p>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-3">Total Raised</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-syne font-bold text-white">450+</p>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-3">Lives Impacted</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-syne font-bold text-green-500">28</p>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-3">Charities</p>
            </div>
            <div className="text-center">
              <p className="text-4xl md:text-5xl font-syne font-bold text-white">12k+</p>
              <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mt-3">Global Players</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-[#050A18] border-t border-gray-800/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-syne font-bold text-white mb-4">How It Works</h2>
            <p className="text-gray-400 text-lg">Three simple steps to win and give back.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-12">
            {[
              { title: '1. Subscribe', desc: 'Sign up for a monthly or yearly plan and select the charity you wish to support.' },
              { title: '2. Enter Scores', desc: 'Log up to 5 of your Stableford golf scores each month to act as your lottery numbers.' },
              { title: '3. Win & Give', desc: 'Match 3, 4, or 5 numbers in our monthly draw to win cash prizes. The rest goes to charity!' }
            ].map((step, i) => (
              <div key={i} className="bg-[#121E3B] p-10 rounded-3xl border border-gray-800 hover:border-green-500/30 transition-colors group">
                <h3 className="text-2xl font-bold text-green-400 mb-4 group-hover:text-green-300 transition-colors">{step.title}</h3>
                <p className="text-gray-400 leading-relaxed text-lg">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Charity Spotlight */}
      {featuredCharity && (
        <section className="py-24 bg-[#0A1128] border-t border-gray-800/50">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center gap-16 bg-gradient-to-br from-[#121E3B] to-[#0A1128] border border-gray-700 rounded-[3rem] p-12 lg:p-16">
              <div className="flex-1 space-y-6">
                <span className="text-green-500 font-bold uppercase tracking-widest text-sm">Charity Spotlight</span>
                <h2 className="text-4xl md:text-5xl font-syne font-bold text-white leading-tight">
                  {featuredCharity.name}
                </h2>
                <p className="text-gray-300 text-lg leading-relaxed">
                  {featuredCharity.description || 'Support this incredible cause by selecting them as your designated charity when you subscribe.'}
                </p>
                <Link href={`/charities`} className="inline-block border-b-2 border-green-500 text-white font-bold pb-1 hover:text-green-400 hover:border-green-400 transition-colors">
                  View full directory →
                </Link>
              </div>
              <div className="flex-1 w-full relative h-[300px] md:h-[400px] rounded-3xl overflow-hidden border border-gray-700 bg-gray-900">
                {featuredCharity.image_url ? (
                  <Image 
                    src={featuredCharity.image_url} 
                    alt={featuredCharity.name} 
                    fill
                    className="object-cover opacity-80 hover:opacity-100 transition-opacity" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-600 font-syne text-xl">Image Unavailable</div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
