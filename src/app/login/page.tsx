import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage({ searchParams }: { searchParams: { message: string, error: string } }) {
  const signIn = async (formData: FormData) => {
    'use server'

    const email = formData.get('email') as string
    const password = formData.get('password') as string
    const supabase = createClient()

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return redirect(`/login?error=${error.message}`)
    }

    return redirect('/dashboard')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0A1128] text-white font-dm-sans px-4">
      <div className="max-w-md w-full space-y-8 bg-[#121E3B] p-8 rounded-2xl shadow-2xl border border-gray-800">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold font-syne text-white">Log in to your account</h2>
        </div>
        <form className="mt-8 space-y-6" action={signIn}>
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label htmlFor="email" className="sr-only">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none relative block w-full px-3 py-3 border border-gray-700 bg-[#0A1128] placeholder-gray-500 text-white rounded-lg focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm transition-all"
                placeholder="Email address"
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="appearance-none relative block w-full px-3 py-3 border border-gray-700 bg-[#0A1128] placeholder-gray-500 text-white rounded-lg focus:outline-none focus:ring-green-500 focus:border-green-500 focus:z-10 sm:text-sm transition-all"
                placeholder="Password"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-lg text-black bg-green-500 hover:bg-green-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
            >
              Sign In
            </button>
          </div>
          
          {searchParams?.error && (
            <p className="mt-4 p-4 bg-red-900/50 text-red-300 text-center rounded-lg text-sm border border-red-500/50">
              {searchParams.error}
            </p>
          )}
          {searchParams?.message && (
            <p className="mt-4 p-4 bg-green-900/50 text-green-300 text-center rounded-lg text-sm border border-green-500/50">
              {searchParams.message}
            </p>
          )}

          <div className="text-center mt-4 text-sm text-gray-400">
            Don&apos;t have an account? <Link href="/signup" className="text-green-400 hover:text-green-300 font-semibold">Sign up</Link>
          </div>
        </form>
      </div>
    </div>
  )
}
