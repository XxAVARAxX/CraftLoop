import { sql } from '@/lib/db';
import { checkPassword, startSession, json } from '@/lib/auth';

export async function POST(req) {
  const { login = '', password = '' } = await req.json();
  const l = login.trim().toLowerCase().replace(/^@/, '');
  const [user] = await sql`select id, password_hash from users where username = ${l} or lower(email) = ${l}`;
  if (!user || !(await checkPassword(password, user.password_hash))) return json({ error: 'Wrong username or password' }, 401);
  await startSession(user.id);
  return json({ ok: true });
}
