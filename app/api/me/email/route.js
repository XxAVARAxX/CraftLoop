import { sql } from '@/lib/db';
import { currentUser, checkPassword, json, needLogin } from '@/lib/auth';

export async function POST(req) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { email = '', password = '' } = await req.json();
  const e = email.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(e)) return json({ error: 'Enter a valid email' }, 400);
  const [u] = await sql`select password_hash from users where id = ${me.id}`;
  if (!(await checkPassword(password, u.password_hash))) return json({ error: 'Password is wrong' }, 401);
  const [taken] = await sql`select 1 from users where lower(email) = ${e} and id <> ${me.id}`;
  if (taken) return json({ error: 'That email already has an account' }, 409);
  await sql`update users set email = ${e} where id = ${me.id}`;
  return json({ ok: true });
}
