import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const { score, date } = body

    if (!score || score < 1 || score > 45) {
      return NextResponse.json({ error: 'Score must be between 1 and 45.' }, { status: 400 })
    }

    const { error } = await supabase
      .from('golf_scores')
      .update({ score, date })
      .eq('id', params.id)
      .eq('user_id', session.user.id) // Security check

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'A score for this date already exists.' }, { status: 400 })
      }
      throw error
    }

    return NextResponse.json({ success: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Invalid input' }, { status: 400 })
  }
}
