import { sql } from '@/lib/db';

export async function POST(req, { params }) {
  if (!sql) return Response.json({ ok: true, demo: true });
  const { id } = await params;
  const { liked } = await req.json();
  const [user] = await sql`select id from users where username = 'craftloop'`;
  if (liked) await sql`insert into likes (user_id, post_id) values (${user.id}, ${id}) on conflict do nothing`;
  else await sql`delete from likes where user_id = ${user.id} and post_id = ${id}`;
  return Response.json({ ok: true });
}
