import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function DashboardPage({ searchParams }: { searchParams: { success: string } }) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  const { data: user } = await supabase
    .from('users')
    .select('subscription_status, subscription_plan, renewal_date, charity_id')
    .eq('id', session?.user.id)
    .single()

  const isActive = user?.subscription_status === 'active'
  const isPending = searchParams.success === 'true' && !isActive

  return (
    <div className="max-w-4xl space-y-8">
      {isPending && (
        <div className="bg-blue-900/30 border border-blue-500/50 p-4 rounded-xl text-blue-300 text-sm flex items-center gap-3 animate-pulse">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
          Payment successful! We are finalizing your subscription (waiting for webhook). Please refresh in a few seconds.
        </div>
      )}
      <h1 className="text-4xl font-syne font-bold text-white">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Subscription Card */}
        <div className="bg-[#121E3B] p-6 rounded-2xl border border-gray-800 shadow-xl">
          <h2 className="text-xl font-semibold mb-2">Subscription Status</h2>
          {isActive ? (
            <div>
              <span className="inline-block px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-sm font-bold border border-green-500/30">Active</span>
              <p className="mt-4 text-gray-400">Plan: {user?.subscription_plan || 'N/A'}</p>
              <p className="text-gray-400">Renews: {user?.renewal_date ? new Date(user.renewal_date).toLocaleDateString() : 'N/A'}</p>
            </div>
          ) : (
            <div>
              <span className="inline-block px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-sm font-bold border border-red-500/30">Inactive</span>
              <p className="mt-4 text-gray-400 text-sm">Subscribe to participate in draws and submit scores.</p>
              <Link href="/pricing" className="mt-4 inline-block bg-green-500 text-black px-6 py-3 rounded-lg font-bold hover:bg-green-400 transition-colors">
                Subscribe Now
              </Link>
            </div>
          )}
        </div>

        {/* Quick Links Card */}
        <div className="bg-[#121E3B] p-6 rounded-2xl border border-gray-800 shadow-xl">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/dashboard/scores" className="block w-full text-center bg-[#0A1128] hover:bg-gray-800 border border-gray-700 text-white px-4 py-3 rounded-lg font-medium transition-colors">
              Manage Scores
            </Link>
            <Link href="/dashboard/draws" className="block w-full text-center bg-[#0A1128] hover:bg-gray-800 border border-gray-700 text-white px-4 py-3 rounded-lg font-medium transition-colors">
              View Latest Draw
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
