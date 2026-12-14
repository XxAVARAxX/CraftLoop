import { sql } from '@/lib/db';
import { currentUser, endSession, checkPassword, USERNAME_RE, json, needLogin } from '@/lib/auth';

export async function PATCH(req) {
  const me = await currentUser();
  if (!me) return needLogin();
  const b = await req.json();
  const username = b.username !== undefined ? String(b.username).trim().toLowerCase() : me.username;
  if (!USERNAME_RE.test(username)) return json({ error: 'Username: 3–24 letters, numbers, dots or underscores' }, 400);
  if (username !== me.username) {
    const [t] = await sql`select 1 from users where username = ${username}`;
    if (t) return json({ error: 'That username is taken' }, 409);
  }
  const display = b.display_name !== undefined ? String(b.display_name).trim().slice(0, 40) : me.display_name;
  const bio = b.bio !== undefined ? String(b.bio).slice(0, 160) : me.bio;
  const theme = ['system', 'dark', 'light'].includes(b.theme) ? b.theme : me.theme;
  await sql`update users set username = ${username}, display_name = ${display}, bio = ${bio}, theme = ${theme} where id = ${me.id}`;
  return json({ ok: true });
}

export async function DELETE(req) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { password = '' } = await req.json();
  const [u] = await sql`select password_hash from users where id = ${me.id}`;
  if (!(await checkPassword(password, u.password_hash))) return json({ error: 'Wrong password' }, 401);
  await endSession();
  await sql`delete from users where id = ${me.id}`;
  return json({ ok: true });
}
