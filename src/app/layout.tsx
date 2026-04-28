import type { Metadata } from 'next'
import { DM_Sans, Syne } from 'next/font/google'
import './globals.css'
import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'

const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-dm-sans' })
const syne = Syne({ subsets: ['latin'], variable: '--font-syne' })

export const metadata: Metadata = {
  title: 'Charity Golf | Play, Win, Give Back',
  description: 'Enter your stableford scores to win the jackpot. Up to 50% goes to your selected charity.',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  return (
    <html lang="en">
      <body className={`${dmSans.variable} ${syne.variable} font-dm-sans bg-[#050A18] text-white min-h-screen flex flex-col`}>
        {/* Global Navigation */}
        <header className="sticky top-0 z-50 bg-[#050A18]/80 backdrop-blur-md border-b border-gray-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-20">
              <Link href="/" className="font-syne text-2xl font-bold text-white tracking-tight">
                Charity<span className="text-green-500">Golf</span>
              </Link>
              <nav className="hidden md:flex space-x-8">
                <Link href="/" className="text-gray-300 hover:text-green-400 font-medium transition-colors">Home</Link>
                <Link href="/charities" className="text-gray-300 hover:text-green-400 font-medium transition-colors">Charities</Link>
                <Link href="/pricing" className="text-gray-300 hover:text-green-400 font-medium transition-colors">Pricing</Link>
              </nav>
              <div className="flex items-center space-x-4">
                {session ? (
                  <Link href="/dashboard" className="bg-[#121E3B] hover:bg-gray-800 border border-gray-700 text-white px-5 py-2 rounded-full font-semibold transition-all">
                    Dashboard
                  </Link>
                ) : (
                  <>
                    <Link href="/login" className="text-gray-300 hover:text-white font-medium">Log In</Link>
                    <Link href="/signup" className="bg-green-500 hover:bg-green-400 text-black px-6 py-2.5 rounded-full font-bold transition-all shadow-[0_0_15px_rgba(34,197,94,0.3)] hover:shadow-[0_0_25px_rgba(34,197,94,0.5)]">
                      Join Now
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow">
          {children}
        </main>

        {/* Global Footer */}
        <footer className="bg-[#02050D] border-t border-gray-800 py-12 mt-auto">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <p className="font-syne text-xl font-bold text-white mb-4">Charity<span className="text-green-500">Golf</span></p>
            <p className="text-gray-500 text-sm">© {new Date().getFullYear()} Charity Golf. All rights reserved. Play responsibly.</p>
          </div>
        </footer>
      </body>
    </html>
  )
}
