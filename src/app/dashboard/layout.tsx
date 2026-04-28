import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#0A1128] text-white font-dm-sans overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 bg-[#121E3B] border-r border-gray-800 flex-col">
        <div className="h-20 flex items-center px-6 border-b border-gray-800">
          <Link href="/" className="text-xl font-syne font-bold text-green-500">Charity Golf</Link>
        </div>
        <nav className="flex-1 py-6 px-4 space-y-2">
          <Link href="/dashboard" className="block px-4 py-2 rounded-lg hover:bg-[#0A1128] transition-colors text-gray-300 hover:text-white">Overview</Link>
          <Link href="/dashboard/scores" className="block px-4 py-2 rounded-lg hover:bg-[#0A1128] transition-colors text-gray-300 hover:text-white">My Scores</Link>
          <Link href="/dashboard/draws" className="block px-4 py-2 rounded-lg hover:bg-[#0A1128] transition-colors text-gray-300 hover:text-white">Draw Results</Link>
          <Link href="/dashboard/settings" className="block px-4 py-2 rounded-lg hover:bg-[#0A1128] transition-colors text-gray-300 hover:text-white">Settings</Link>
        </nav>
        <div className="p-4 border-t border-gray-800">
          <p className="text-sm text-gray-400 truncate">{session.user.email}</p>
          <form action="/auth/signout" method="post">
            <button className="mt-2 text-sm text-red-500 hover:text-red-400 font-semibold w-full text-left">Sign Out</button>
          </form>
        </div>
      </aside>

      {/* Mobile Top Nav */}
      <header className="md:hidden bg-[#121E3B] border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-syne font-bold text-green-500">Charity Golf</Link>
        <div className="flex gap-4 text-xs font-semibold uppercase tracking-wider">
          <Link href="/dashboard" className="text-gray-400">Home</Link>
          <Link href="/dashboard/scores" className="text-gray-400">Scores</Link>
          <Link href="/dashboard/draws" className="text-gray-400">Draws</Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-12 bg-[#0A1128]">
        {children}
      </main>
    </div>
  )
}
