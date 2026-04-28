import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function CharitiesPage() {
  const supabase = createClient()
  
  // Fetch all charities
  const { data: charities } = await supabase
    .from('charities')
    .select('*')
    .order('name')

  return (
    <div className="min-h-screen bg-[#050A18] py-24 px-4 font-dm-sans">
      <div className="max-w-7xl mx-auto">
        
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-5xl md:text-6xl font-syne font-extrabold text-white mb-6">
            Causes We <span className="text-green-500">Support</span>
          </h1>
          <p className="text-xl text-gray-400 leading-relaxed">
            When you subscribe, a minimum of 10% of your fee goes directly to the charity of your choice. Explore the organizations making a difference below.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {charities && charities.map((charity) => (
            <div key={charity.id} className="bg-[#121E3B] border border-gray-800 rounded-3xl overflow-hidden hover:border-green-500/50 transition-colors group flex flex-col">
              <div className="h-48 bg-gray-900 relative overflow-hidden">
                {charity.image_url ? (
                  <img 
                    src={charity.image_url} 
                    alt={charity.name} 
                    className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity duration-500 group-hover:scale-105" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1a2d5c] to-[#0A1128]">
                    <span className="text-gray-500 font-syne text-lg">No Image</span>
                  </div>
                )}
                {charity.is_featured && (
                  <div className="absolute top-4 left-4 bg-green-500 text-black text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Featured
                  </div>
                )}
              </div>
              <div className="p-8 flex-1 flex flex-col">
                <h2 className="text-2xl font-syne font-bold text-white mb-4">{charity.name}</h2>
                <p className="text-gray-400 leading-relaxed mb-8 flex-1">
                  {charity.description || 'Information coming soon. Support this charity by selecting them in your dashboard.'}
                </p>
                <div className="mt-auto space-y-3">
                  <Link 
                    href={`/charities/${charity.id}`}
                    className="block w-full text-center bg-[#0A1128] hover:bg-gray-800 border border-gray-700 text-white font-bold py-3 rounded-xl transition-all"
                  >
                    View Profile
                  </Link>
                  <button className="w-full bg-green-500 hover:bg-green-400 text-black font-bold py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(34,197,94,0.2)]">
                    Donate Now
                  </button>
                </div>
              </div>
            </div>
          ))}

          {(!charities || charities.length === 0) && (
            <div className="col-span-full text-center py-20 bg-[#121E3B] rounded-3xl border border-gray-800 border-dashed">
              <h3 className="text-2xl text-gray-400 font-syne">No charities listed yet.</h3>
              <p className="text-gray-500 mt-2">Admins can add charities from the Admin Dashboard.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
