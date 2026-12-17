import { sql } from '@/lib/db';
import { PACKS } from '@/lib/payments';
import { currentUser, json, needLogin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const me = await currentUser();
  if (!me) return needLogin();
  const [u] = await sql`select coins from users where id = ${me.id}`;
  const [t] = await sql`select coalesce(sum(amount) filter (where receiver_id = ${me.id}), 0)::int as received,
    coalesce(sum(amount) filter (where sender_id = ${me.id}), 0)::int as sent from gifts where receiver_id = ${me.id} or sender_id = ${me.id}`;
  const history = await sql`select g.id, g.amount, g.created_at, g.post_id, g.opened_at,
      case when g.sender_id = ${me.id} then 'sent' else 'received' end as dir,
      u.username, u.avatar_key, u.display_name
    from gifts g left join users u on u.id = case when g.sender_id = ${me.id} then g.receiver_id else g.sender_id end
    where g.sender_id = ${me.id} or g.receiver_id = ${me.id} order by g.created_at desc limit 100`;
  const bought = await sql`select session_id as id, coins as amount, created_at, 'bought' as dir from coin_purchases where user_id = ${me.id} order by created_at desc limit 50`;
  const all = [...history, ...bought].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  return json({ coins: u.coins, ...t, history: all, packs: PACKS, canBuy: !!process.env.STRIPE_SECRET_KEY });
}
