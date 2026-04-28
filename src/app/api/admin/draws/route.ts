import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { executeDraw } from '@/lib/draw-engine'

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  // Strict Admin Check
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { data: user } = await supabase.from('users').select('role').eq('id', session.user.id).single()
  if (user?.role !== 'admin') return NextResponse.json({ error: 'Forbidden. Admin only.' }, { status: 403 })

  const { type, isSimulation } = await req.json()

  try {
    const result = await executeDraw(type, isSimulation)
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
