import { currentUser, json, needLogin } from '@/lib/auth';
import { creditSession, stripe } from '@/lib/payments';

export const dynamic = 'force-dynamic';

// Called when the buyer comes back from Checkout, so coins show up even before the webhook lands.
export async function POST(req) {
  const me = await currentUser();
  if (!me) return needLogin();
  const st = stripe();
  const { session_id } = await req.json().catch(() => ({}));
  if (!st || typeof session_id !== 'string' || !session_id.startsWith('cs_')) return json({ error: 'Unknown payment' }, 400);
  const s = await st.checkout.sessions.retrieve(session_id).catch(() => null);
  if (!s || Number(s.metadata?.user_id) !== me.id) return json({ error: 'Unknown payment' }, 400);
  if (s.payment_status !== 'paid') return json({ paid: false });
  await creditSession(s);
  return json({ paid: true, coins: Number(s.metadata.coins) });
}
