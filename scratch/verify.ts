import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import path from 'path'

dotenv.config({ path: path.resolve(__dirname, '../.env.local') })

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

async function checkStatus() {
  const { data, error } = await supabase
    .from('users')
    .select('subscription_status, role')
    .eq('email', 'paulson.k14@gmail.com')
    .single()

  if (error) console.error(error)
  else console.log('Current Status:', data)
}

checkStatus()
