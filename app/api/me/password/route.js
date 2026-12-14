import { sql } from '@/lib/db';
import { currentUser, checkPassword, hashPassword, json, needLogin } from '@/lib/auth';

export async function POST(req) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { current = '', next = '' } = await req.json();
  const [u] = await sql`select password_hash from users where id = ${me.id}`;
  if (!(await checkPassword(current, u.password_hash))) return json({ error: 'Current password is wrong' }, 401);
  if (next.length < 8) return json({ error: 'New password needs at least 8 characters' }, 400);
  await sql`update users set password_hash = ${await hashPassword(next)} where id = ${me.id}`;
  return json({ ok: true });
}
