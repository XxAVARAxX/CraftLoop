import { currentUser, json, needLogin } from '@/lib/auth';
import { PACKS, centsFor, stripe } from '@/lib/payments';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  const me = await currentUser();
  if (!me) return needLogin();
  const st = stripe();
  if (!st) return json({ error: 'Buying coins isn’t switched on yet. Try again soon.' }, 503);
  const { coins } = await req.json().catch(() => ({}));
  if (!PACKS.includes(coins)) return json({ error: 'Pick a coin pack' }, 400);
  const origin = process.env.APP_URL || `${req.headers.get('x-forwarded-proto') || 'https'}://${req.headers.get('host')}`;
  const s = await st.checkout.sessions.create({
    mode: 'payment',
    line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: centsFor(coins), product_data: { name: `${coins} Meko coins` } } }],
    metadata: { user_id: String(me.id), coins: String(coins) },
    client_reference_id: String(me.id),
    customer_email: me.email || undefined,
    success_url: `${origin}/settings/wallet?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/settings/wallet`,
  });
  return json({ url: s.url });
}
