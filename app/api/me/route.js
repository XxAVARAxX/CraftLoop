import { sql } from '@/lib/db';
import { currentUser, endSession, checkPassword, USERNAME_RE, json, needLogin } from '@/lib/auth';
import { CATEGORY_IDS } from '@/lib/categories';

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
  const lang = ['en', 'de', 'ar', 'fr'].includes(b.lang) ? b.lang : me.lang || 'en';
  let phone = me.phone;
  if (b.phone !== undefined) {
    phone = String(b.phone).replace(/[^\d+]/g, '').slice(0, 20) || null;
    if (phone && !/^\+?\d{6,18}$/.test(phone)) return json({ error: 'Enter a valid phone number, like +49 176 1234567' }, 400);
  }
  let links = me.links || [];
  if (Array.isArray(b.links)) {
    links = [];
    for (const l of b.links.slice(0, 5)) {
      let url = String(l.url || '').trim();
      if (!url) continue;
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      try { const u = new URL(url); if (!/^https?:$/.test(u.protocol)) throw 0; url = u.toString(); }
      catch { return json({ error: `This link doesn’t look right: ${l.url}` }, 400); }
      links.push({ label: String(l.label || '').trim().slice(0, 30), url: url.slice(0, 300) });
    }
  }
  const categories = Array.isArray(b.categories) ? [...new Set(b.categories.filter(c => CATEGORY_IDS.has(c)))].slice(0, 15) : me.categories || [];
  await sql`update users set categories = ${categories}, username = ${username}, display_name = ${display}, bio = ${bio}, theme = ${theme}, lang = ${lang}, phone = ${phone}, links = ${JSON.stringify(links)}::jsonb where id = ${me.id}`;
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
