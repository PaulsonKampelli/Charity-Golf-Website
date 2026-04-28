'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function AdminCharitiesPage() {
  const [charities, setCharities] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const fetchCharities = useCallback(async () => {
    const { data } = await supabase.from('charities').select('*').order('created_at', { ascending: false })
    if (data) setCharities(data)
  }, [supabase])

  useEffect(() => {
    fetchCharities()
  }, [fetchCharities])

  const toggleFeatured = async (id: string, current: boolean) => {
    // Unset others if we are setting this one to featured
    if (!current) {
      await supabase.from('charities').update({ is_featured: false }).neq('id', id)
    }
    await supabase.from('charities').update({ is_featured: !current }).eq('id', id)
    fetchCharities()
  }

  const deleteCharity = async (id: string) => {
    if (!confirm("Are you sure?")) return
    await supabase.from('charities').delete().eq('id', id)
    fetchCharities()
  }

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-syne font-bold text-white">Charity Management</h1>
        <button className="bg-green-500 text-black px-4 py-2 rounded-lg font-bold hover:bg-green-400">Add Charity</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {charities.map((c) => (
          <div key={c.id} className="bg-[#0A1128] rounded-2xl border border-gray-800 overflow-hidden flex flex-col">
            <div className="h-40 bg-gray-900 relative">
              {c.image_url ? (
                <img src={c.image_url} alt={c.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-700">No Image</div>
              )}
              {c.is_featured && (
                <span className="absolute top-4 right-4 bg-green-500 text-black text-xs font-bold px-2 py-1 rounded">Featured</span>
              )}
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h2 className="text-xl font-bold mb-2">{c.name}</h2>
              <p className="text-gray-400 text-sm mb-6 flex-1 line-clamp-3">{c.description}</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => toggleFeatured(c.id, c.is_featured)}
                  className={`flex-1 text-xs font-bold py-2 rounded border transition-colors ${c.is_featured ? 'border-green-500 text-green-500 hover:bg-green-500/10' : 'border-gray-700 text-gray-400 hover:bg-gray-800'}`}
                >
                  {c.is_featured ? 'Unfeature' : 'Feature'}
                </button>
                <button 
                  onClick={() => deleteCharity(c.id)}
                  className="px-4 py-2 rounded bg-red-500/10 text-red-500 hover:bg-red-500/20 text-xs font-bold transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
