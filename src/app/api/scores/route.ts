import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function POST(req: Request) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const { score, date } = body

    if (!score || score < 1 || score > 45) {
      return NextResponse.json({ error: 'Score must be between 1 and 45.' }, { status: 400 })
    }

    // Check subscription status
    const { data: userData } = await supabase
      .from('users')
      .select('subscription_status')
      .eq('id', session.user.id)
      .single()

    if (userData?.subscription_status !== 'active') {
      return NextResponse.json({ error: 'An active subscription is required to add scores.' }, { status: 403 })
    }

    // Insert score
    const { error } = await supabase.from('golf_scores').insert({
      user_id: session.user.id,
      score,
      date
    })

    if (error) {
      if (error.code === '23505') { // Unique constraint violation code
        return NextResponse.json({ error: 'A score for this date already exists.' }, { status: 400 })
      }
      throw error
    }

    return NextResponse.json({ success: true })
  } catch (e: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
    return NextResponse.json({ error: e.message || 'Invalid input' }, { status: 400 })
  }
}
