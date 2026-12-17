import { json } from '@/lib/auth';
import { creditSession, stripe } from '@/lib/payments';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const st = stripe(), secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!st || !secret) return json({ error: 'not configured' }, 503);
  let event;
  try { event = st.webhooks.constructEvent(await req.text(), req.headers.get('stripe-signature'), secret); }
  catch { return json({ error: 'bad signature' }, 400); }
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    await creditSession(event.data.object);
  }
  return json({ received: true });
}
