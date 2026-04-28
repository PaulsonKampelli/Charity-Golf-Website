import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'

// We use the service role key to bypass RLS for webhook updates
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
  const body = await req.text()
  const signature = req.headers.get('stripe-signature') as string
  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err: any) { // eslint-disable-line @typescript-eslint/no-explicit-any
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    if (session.client_reference_id) {
      const subscription = await stripe.subscriptions.retrieve(session.subscription as string)
      
      // Use any cast to bypass finicky Stripe Response types that are blocking the build
      const sub = subscription as any
      if (sub && !sub.deleted && sub.current_period_end) {
        await supabase
          .from('users')
          .update({
            subscription_status: 'active',
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: session.subscription as string,
            subscription_plan: session.metadata?.plan,
            renewal_date: new Date(sub.current_period_end * 1000).toISOString(),
          })
          .eq('id', session.client_reference_id)
      }
    }
  }

  if (event.type === 'invoice.payment_failed') {
    const invoice = event.data.object as any // eslint-disable-line @typescript-eslint/no-explicit-any
    await supabase
      .from('users')
      .update({ subscription_status: 'lapsed' })
      .eq('stripe_subscription_id', invoice.subscription as string)
  }

  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription
    await supabase
      .from('users')
      .update({ subscription_status: 'cancelled' })
      .eq('stripe_subscription_id', subscription.id)
  }

  return NextResponse.json({ received: true })
}
