import { createClient } from '@/utils/supabase/server'

export default async function AdminDashboard() {
  const supabase = createClient()
  
  // Aggregate data for dashboard
  const { count: userCount } = await supabase.from('users').select('*', { count: 'exact', head: true })
  const { count: activeSubs } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('subscription_status', 'active')
  
  const { data: config } = await supabase.from('prize_pool_config').select('jackpot_rollover_amount').single()
  const { data: winners } = await supabase.from('draw_results').select('prize_amount')
  const totalWinnings = winners?.reduce((acc, w) => acc + Number(w.prize_amount), 0) || 0
  const { count: drawCount } = await supabase.from('draw_history').select('*', { count: 'exact', head: true })
  const { count: totalWinners } = await supabase.from('draw_results').select('*', { count: 'exact', head: true })

  // Mock prize pool calculation based on PRD logic (portion of each sub)
  const estimatedPrizePool = (activeSubs || 0) * 19 * 0.4 // 40% of monthly sub
  const estimatedCharity = (activeSubs || 0) * 19 * 0.1 // 10% min

  return (
    <div className="max-w-6xl space-y-12 pb-20">
      <div className="flex justify-between items-center">
        <h1 className="text-4xl font-syne font-bold text-white">Platform Statistics</h1>
        <div className="text-sm text-gray-500">Live data from Supabase</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#0A1128] p-6 rounded-2xl border border-gray-800 shadow-xl">
          <h2 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Total Users</h2>
          <p className="text-3xl font-syne text-white">{userCount || 0}</p>
        </div>
        <div className="bg-[#0A1128] p-6 rounded-2xl border border-green-500/30 shadow-xl relative overflow-hidden">
          <h2 className="text-green-400 text-xs font-bold uppercase tracking-wider mb-2">Active Subs</h2>
          <p className="text-3xl font-syne text-white">{activeSubs || 0}</p>
        </div>
        <div className="bg-[#0A1128] p-6 rounded-2xl border border-gray-800 shadow-xl">
          <h2 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Draws Held</h2>
          <p className="text-3xl font-syne text-white">{drawCount || 0}</p>
        </div>
        <div className="bg-[#0A1128] p-6 rounded-2xl border border-gray-800 shadow-xl">
          <h2 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Total Winners</h2>
          <p className="text-3xl font-syne text-white">{totalWinners || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-[#121E3B] to-[#0A1128] p-8 rounded-3xl border border-gray-800 shadow-2xl">
          <h3 className="text-xl font-bold mb-4">Charity Impact</h3>
          <p className="text-5xl font-syne font-bold text-green-500 mb-2">${estimatedCharity.toFixed(2)}</p>
          <p className="text-gray-500 text-sm italic">Estimated based on active subscriptions</p>
        </div>
        <div className="bg-gradient-to-br from-[#121E3B] to-[#0A1128] p-8 rounded-3xl border border-gray-800 shadow-2xl">
          <h3 className="text-xl font-bold mb-4">Payouts Paid</h3>
          <p className="text-5xl font-syne font-bold text-white mb-2">${totalWinnings.toFixed(2)}</p>
          <p className="text-gray-500 text-sm">Total verified cash prizes</p>
        </div>
        <div className="bg-gradient-to-br from-[#1a2d5c] to-[#0A1128] p-8 rounded-3xl border border-blue-500/30 shadow-2xl">
          <h3 className="text-xl font-bold mb-4 text-blue-400">Next Jackpot</h3>
          <p className="text-5xl font-syne font-bold text-white mb-2">${estimatedPrizePool.toFixed(2)}</p>
          <p className="text-gray-500 text-sm">Forecasted for current month</p>
        </div>
      </div>
    </div>
  )
}
