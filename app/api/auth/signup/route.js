import { sql } from '@/lib/db';
import { hashPassword, startSession, USERNAME_RE, json } from '@/lib/auth';

export async function POST(req) {
  const { email = '', username = '', password = '' } = await req.json();
  const e = email.trim().toLowerCase();
  const u = username.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(e)) return json({ error: 'Enter a valid email', field: 'email' }, 400);
  if (!USERNAME_RE.test(u)) return json({ error: 'Username: 3–24 letters, numbers, dots or underscores', field: 'username' }, 400);
  if (password.length < 8) return json({ error: 'Password needs at least 8 characters', field: 'password' }, 400);
  const taken = await sql`select username, lower(email) as email from users where username = ${u} or lower(email) = ${e}`;
  if (taken.some(t => t.email === e)) return json({ error: 'That email already has an account', field: 'email' }, 409);
  if (taken.length) return json({ error: 'That username is taken', field: 'username' }, 409);
  const [user] = await sql`insert into users (email, username, display_name, password_hash)
    values (${e}, ${u}, ${u}, ${await hashPassword(password)}) returning id`;
  await startSession(user.id);
  return json({ ok: true });
}
