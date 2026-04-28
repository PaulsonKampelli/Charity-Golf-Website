'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function UserDrawsPage() {
  const [latestDraw, setLatestDraw] = useState<any>(null)
  const [myResults, setMyResults] = useState<any[]>([])
  const [jackpot, setJackpot] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  const fetchData = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return

    // Fetch prize pool config
    const { data: config } = await supabase.from('prize_pool_config').select('jackpot_rollover_amount').single()
    if (config) setJackpot(Number(config.jackpot_rollover_amount))

    // Fetch latest published draw
    const { data: draw } = await supabase
      .from('draws')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(1)
      .single()
    
    if (draw) {
      setLatestDraw(draw)
      // Fetch user's result for this draw
      const { data: results } = await supabase
        .from('draw_results')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('draw_id', draw.id)
      
      if (results) setMyResults(results)
    }
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleProofUpload = async (resultId: string) => {
    const proofUrl = prompt("Enter proof image URL (simulation):")
    if (!proofUrl) return

    await supabase.from('draw_results').update({ proof_url: proofUrl }).eq('id', resultId)
    fetchData()
    alert("Proof submitted for review!")
  }

  if (loading) return <div className="text-white">Loading results...</div>

  return (
    <div className="max-w-4xl space-y-12">
      <h1 className="text-4xl font-syne font-bold text-white">Monthly Draw Results</h1>

      {latestDraw ? (
        <section className="bg-[#121E3B] p-8 rounded-3xl border border-gray-800 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5 text-green-500">
            <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"></path></svg>
          </div>

          <div className="relative z-10">
            <div className="flex justify-between items-start mb-8">
              <div>
                <p className="text-green-500 font-bold uppercase tracking-widest text-sm mb-1">Latest Draw</p>
                <h2 className="text-3xl font-syne font-bold text-white">{new Date(latestDraw.created_at).toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
              </div>
              <div className="text-right">
                <p className="text-gray-400 text-sm mb-1">Jackpot Pool</p>
                <p className="text-2xl font-syne font-bold text-white">${jackpot.toFixed(2)}</p>
              </div>
            </div>

            <div className="flex gap-4 mb-10">
              {latestDraw.drawn_numbers.map((num: number, i: number) => (
                <div key={i} className="w-16 h-16 bg-gradient-to-br from-green-400 to-green-600 text-black font-extrabold text-2xl rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,197,94,0.3)]">
                  {num}
                </div>
              ))}
            </div>

            {myResults.length > 0 ? (
              <div className="bg-green-500/10 border border-green-500/30 p-6 rounded-2xl">
                <h3 className="text-green-400 font-bold text-xl mb-4">🎉 YOU WON!</h3>
                {myResults.map(r => (
                  <div key={r.id} className="flex justify-between items-center">
                    <div>
                      <p className="text-white font-semibold">{r.match_type} Number Match</p>
                      <p className="text-2xl font-syne font-bold text-green-500">${Number(r.prize_amount).toFixed(2)}</p>
                    </div>
                    <div>
                      {r.verification_status === 'pending' ? (
                        r.proof_url ? (
                          <span className="text-yellow-500 text-sm font-bold bg-yellow-500/10 px-3 py-1 rounded-full">Review Pending</span>
                        ) : (
                          <button 
                            onClick={() => handleProofUpload(r.id)}
                            className="bg-white text-black px-4 py-2 rounded-lg font-bold hover:bg-gray-200 transition-colors"
                          >
                            Upload Proof
                          </button>
                        )
                      ) : (
                        <span className={`text-sm font-bold px-3 py-1 rounded-full ${r.verification_status === 'approved' ? 'bg-green-500 text-black' : 'bg-red-500 text-white'}`}>
                          {r.verification_status.toUpperCase()}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-800/30 border border-gray-700 p-6 rounded-2xl text-center">
                <p className="text-gray-400">No matches this month. Better luck next time!</p>
              </div>
            )}
          </div>
        </section>
      ) : (
        <div className="bg-[#121E3B] p-12 rounded-3xl border border-gray-800 border-dashed text-center">
          <p className="text-gray-500 text-lg">No draws have been published yet. Check back soon!</p>
        </div>
      )}
    </div>
  )
}
