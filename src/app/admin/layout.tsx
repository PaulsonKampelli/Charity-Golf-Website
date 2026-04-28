import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    redirect('/login')
  }

  // Check role
  const { data: user } = await supabase
    .from('users')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if (user?.role !== 'admin') {
    redirect('/dashboard') // Redirect non-admins to user dashboard
  }

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#050A18] text-white font-dm-sans overflow-hidden">
      {/* Admin Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 bg-[#0A1128] border-r border-gray-800 flex-col">
        <div className="h-20 flex items-center px-6 border-b border-gray-800 bg-red-900/10">
          <h1 className="text-xl font-syne font-bold text-red-500">Admin Panel</h1>
        </div>
        <nav className="flex-1 py-6 px-4 space-y-2">
          <Link href="/admin" className="block px-4 py-2 rounded-lg hover:bg-[#121E3B] transition-colors text-gray-300">Overview</Link>
          <Link href="/admin/draws" className="block px-4 py-2 rounded-lg hover:bg-[#121E3B] transition-colors text-gray-300">Draw Management</Link>
          <Link href="/admin/charities" className="block px-4 py-2 rounded-lg hover:bg-[#121E3B] transition-colors text-gray-300">Charities</Link>
          <Link href="/admin/users" className="block px-4 py-2 rounded-lg hover:bg-[#121E3B] transition-colors text-gray-300">Users & Winners</Link>
        </nav>
        <div className="p-4 border-t border-gray-800">
          <Link href="/dashboard" className="text-sm text-green-500 hover:text-green-400 font-semibold block mb-4">← Back to User App</Link>
        </div>
      </aside>

      {/* Mobile Top Nav */}
      <header className="md:hidden bg-[#0A1128] border-b border-gray-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-syne font-bold text-red-500">Admin</h1>
        <div className="flex gap-4 text-xs font-semibold uppercase tracking-wider">
          <Link href="/admin" className="text-gray-400">Home</Link>
          <Link href="/admin/draws" className="text-gray-400">Draws</Link>
          <Link href="/admin/users" className="text-gray-400">Users</Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-12">
        {children}
      </main>
    </div>
  )
}
