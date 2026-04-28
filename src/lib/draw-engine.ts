import { createClient } from '@supabase/supabase-js'

// We use the service role key since this runs via an Admin/Cron process bypassing RLS
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function executeDraw(type: 'random' | 'algorithmic', isSimulation: boolean) {
  // 1. Fetch current prize pool config and jackpot rollover
  const { data: config } = await supabase.from('prize_pool_config').select('*').single()
  const jackpotRollover = config?.jackpot_rollover_amount || 0
  const contributionPct = config?.subscription_contribution_pct || 50

  // 2. Calculate current month's contribution
  // For simplicity in this demo, we'll assume each active sub contributes $10 (of which 50% goes to pool)
  // In a real app, we'd sum the actual Stripe payments.
  const { count: activeSubCount } = await supabase
    .from('users')
    .select('*', { count: 'exact', head: true })
    .eq('subscription_status', 'active')
  
  const monthlyContribution = (activeSubCount || 0) * 10 * (contributionPct / 100)
  const totalPool = monthlyContribution + Number(jackpotRollover)

  // 3. Fetch all user scores
  const { data: allScores, error } = await supabase
    .from('golf_scores')
    .select('user_id, score')

  if (error) {
    throw new Error('Failed to fetch scores for the draw.')
  }

  // Group scores by user
  const userScores: Record<string, number[]> = {}
  allScores.forEach(s => {
    if (!userScores[s.user_id]) userScores[s.user_id] = []
    userScores[s.user_id].push(s.score)
  })

  // 4. Generate Drawn Numbers
  let drawnNumbers: number[] = []
  if (type === 'random' || !allScores || allScores.length === 0) {
    while (drawnNumbers.length < 5) {
      const num = Math.floor(Math.random() * 45) + 1
      if (!drawnNumbers.includes(num)) drawnNumbers.push(num)
    }
  } else {
    const frequencies: Record<number, number> = {}
    for (let i = 1; i <= 45; i++) frequencies[i] = 0
    allScores.forEach((s) => frequencies[s.score]++)
    const sorted = Object.keys(frequencies).sort(
      (a, b) => frequencies[parseInt(a)] - frequencies[parseInt(b)]
    )
    drawnNumbers = sorted.slice(0, 5).map(Number)
  }

  // 5. Match Users
  const winners: { user_id: string, matches: number }[] = []
  Object.entries(userScores).forEach(([userId, scores]) => {
    const matches = scores.filter(s => drawnNumbers.includes(s)).length
    if (matches >= 3) {
      winners.push({ user_id: userId, matches })
    }
  })

  // 6. Calculate Prizes
  const match5 = winners.filter(w => w.matches === 5)
  const match4 = winners.filter(w => w.matches === 4)
  const match3 = winners.filter(w => w.matches === 3)

  const pool5 = totalPool * 0.40
  const pool4 = totalPool * 0.35
  const pool3 = totalPool * 0.25

  const resultsToInsert: any[] = []
  let newJackpotRollover = 0

  if (match5.length > 0) {
    const prize = pool5 / match5.length
    match5.forEach(w => resultsToInsert.push({ user_id: w.user_id, match_type: 5, prize_amount: prize }))
  } else {
    newJackpotRollover = pool5
  }

  if (match4.length > 0) {
    const prize = pool4 / match4.length
    match4.forEach(w => resultsToInsert.push({ user_id: w.user_id, match_type: 4, prize_amount: prize }))
  }

  if (match3.length > 0) {
    const prize = pool3 / match3.length
    match3.forEach(w => resultsToInsert.push({ user_id: w.user_id, match_type: 3, prize_amount: prize }))
  }

  // 7. Save to DB (if not simulation)
  if (!isSimulation) {
    const { data: draw, error: drawError } = await supabase.from('draws').insert({
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear(),
      status: 'published',
      draw_type: type,
      drawn_numbers: drawnNumbers,
      jackpot_carried_over: Number(jackpotRollover)
    }).select().single()

    if (drawError) throw new Error('Draw creation failed: ' + drawError.message)

    if (resultsToInsert.length > 0) {
      const results = resultsToInsert.map(r => ({ ...r, draw_id: draw.id }))
      const { error: resError } = await supabase.from('draw_results').insert(results)
      if (resError) throw new Error('Result insertion failed: ' + resError.message)
    }

    // Update jackpot rollover for next month
    await supabase.from('prize_pool_config').update({ jackpot_rollover_amount: newJackpotRollover }).match({ id: config?.id })
  }

  return { 
    drawnNumbers, 
    isSimulation, 
    type, 
    stats: {
      totalPool,
      winnersCount: winners.length,
      match5: match5.length,
      match4: match4.length,
      match3: match3.length,
      newJackpotRollover
    }
  }
}

