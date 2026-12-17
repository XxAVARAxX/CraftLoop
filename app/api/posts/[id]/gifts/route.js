import { q } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

// Sends a gift box on a post: coins move from the sender to the post owner in one statement,
// and a comment with the gift is added. Only sender and receiver can ever see the amount.
export async function POST(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { id } = await params;
  const b = await req.json();
  const amount = Math.floor(Number(b.amount));
  const note = String(b.note || '').trim().slice(0, 300);
  if (!(amount >= 1 && amount <= 100000)) return json({ error: 'Choose how many coins to send' }, 400);
  const [post] = await q(`select p.user_id from posts p where p.id = $1 and not coalesce(p.hidden, false)`, [id]);
  if (!post) return json({ error: 'Post not found' }, 404);
  if (post.user_id === me.id) return json({ error: 'You can’t send a gift to yourself' }, 400);
  const [blocked] = await q(`select 1 from blocks where (blocker_id = $1 and blocked_id = $2) or (blocker_id = $2 and blocked_id = $1)`, [me.id, post.user_id]);
  if (blocked) return json({ error: 'You can’t send a gift here' }, 403);
  const rows = await q(`
    with d as (update users set coins = coins - $3 where id = $1 and coins >= $3 returning coins),
    r as (update users set coins = coins + $3 where id = $4 and exists (select 1 from d) returning id),
    g as (insert into gifts (sender_id, receiver_id, post_id, amount) select $1, $4, $2, $3 from d returning id),
    c as (insert into comments (user_id, post_id, body, gift_id) select $1, $2, $5, g.id from g returning id, created_at, gift_id)
    select c.id, c.created_at, c.gift_id, (select coins from d) as balance from c`, [me.id, id, amount, post.user_id, note]);
  if (!rows.length) return json({ error: 'Not enough coins' }, 402);
  const r = rows[0];
  return json({
    id: r.id, body: note, created_at: r.created_at, username: me.username, avatar_key: me.avatar_key, user_id: me.id,
    gift: { id: r.gift_id, amount, opened: false, mine: true }, balance: r.balance,
  }, 201);
}
