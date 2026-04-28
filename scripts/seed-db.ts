import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function seed() {
  console.log('🌱 Seeding database...')

  // 1. Create Charities
  const { data: charities } = await supabase.from('charities').upsert([
    { name: 'Ocean CleanUp', description: 'Removing plastic from the worlds oceans.', image_url: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?auto=format&fit=crop&q=80', is_featured: true },
    { name: 'Trees for Future', description: 'Planting trees to restore ecosystems.', image_url: 'https://images.unsplash.com/photo-1542601906990-b4d3fb773b09?auto=format&fit=crop&q=80', is_featured: false },
    { name: 'Education for All', description: 'Providing books and supplies to rural schools.', image_url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80', is_featured: false },
  ]).select()

  console.log('✅ Charities created')

  // 2. Set Prize Pool Config
  await supabase.from('prize_pool_config').upsert([
    { id: '11111111-1111-1111-1111-111111111111', jackpot_rollover_amount: 5000.00 }
  ])

  console.log('✅ Prize pool config initialized')

  // 3. Create some mock users (Requires Auth which we can't easily do here, 
  // but we can insert into public.users if the trigger is off or just assume they exist)
  
  console.log('✨ Seed complete!')
}

seed().catch(console.error)
