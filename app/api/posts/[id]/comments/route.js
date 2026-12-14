import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const me = await currentUser();
  const { id } = await params;
  const m = me?.id || 0;
  return json(await sql`select c.id, c.body, c.created_at, u.username, u.avatar_key, u.id as user_id
    from comments c join users u on u.id = c.user_id where c.post_id = ${id} and not coalesce(u.banned, false)
      and u.id not in (select blocked_id from blocks where blocker_id = ${m} union select blocker_id from blocks where blocked_id = ${m})
    order by c.created_at asc limit 300`);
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
