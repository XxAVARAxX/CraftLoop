import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const me = await currentUser();
  const { id } = await params;
  const m = me?.id || 0;
  const rows = await sql`select c.id, c.body, c.created_at, u.username, u.avatar_key, u.id as user_id,
      g.id as gift_id, g.amount as gift_amount, g.opened_at as gift_opened, g.sender_id, g.receiver_id, ru.username as gift_to
    from comments c join users u on u.id = c.user_id
      left join gifts g on g.id = c.gift_id left join users ru on ru.id = g.receiver_id
    where c.post_id = ${id} and not coalesce(u.banned, false)
      and u.id not in (select blocked_id from blocks where blocker_id = ${m} union select blocker_id from blocks where blocked_id = ${m})
    order by c.created_at asc limit 300`;
  // The amount stays secret: only the sender and the receiver get it
  return json(rows.map(({ gift_id, gift_amount, gift_opened, sender_id, receiver_id, gift_to, ...c }) => ({
    ...c,
    gift: gift_id ? {
      id: gift_id, to: gift_to, opened: !!gift_opened,
      mine: m === sender_id, forMe: m === receiver_id,
      amount: m === sender_id || (m === receiver_id && gift_opened) ? gift_amount : null,
    } : null,
  })));
}

export async function POST(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { id } = await params;
  const body = String((await req.json()).body || '').trim().slice(0, 1000);
  const [blocked] = await sql`select 1 from posts p join blocks b on (b.blocker_id = p.user_id and b.blocked_id = ${me.id}) where p.id = ${id}`;
  if (blocked) return json({ error: 'You can’t comment on this post' }, 403);
  if (!body) return json({ error: 'Write something first' }, 400);
  const [c] = await sql`insert into comments (user_id, post_id, body) values (${me.id}, ${id}, ${body}) returning id, body, created_at`;
  return json({ ...c, username: me.username, avatar_key: me.avatar_key, user_id: me.id }, 201);
}

export async function DELETE(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { id } = await params;
  const cid = new URL(req.url).searchParams.get('c');
  await sql`delete from comments where id = ${cid} and post_id = ${id}
    and (user_id = ${me.id} or post_id in (select id from posts where user_id = ${me.id}))`;
  return json({ ok: true });
}
