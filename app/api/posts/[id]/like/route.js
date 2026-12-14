import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export async function POST(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { id } = await params;
  const { on } = await req.json();
  if (on) await sql`insert into likes (user_id, post_id) values (${me.id}, ${id}) on conflict do nothing`;
  else await sql`delete from likes where user_id = ${me.id} and post_id = ${id}`;
  return json({ ok: true });
}
