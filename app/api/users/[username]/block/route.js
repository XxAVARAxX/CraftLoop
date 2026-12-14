import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export async function POST(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { username } = await params;
  const { on } = await req.json();
  const [u] = await sql`select id from users where username = ${username}`;
  if (!u || u.id === me.id) return json({ error: 'Not possible' }, 400);
  if (on) {
    await sql`insert into blocks (blocker_id, blocked_id) values (${me.id}, ${u.id}) on conflict do nothing`;
    await sql`delete from follows where (follower_id = ${me.id} and following_id = ${u.id}) or (follower_id = ${u.id} and following_id = ${me.id})`;
  } else {
    await sql`delete from blocks where blocker_id = ${me.id} and blocked_id = ${u.id}`;
  }
  return json({ ok: true });
}
