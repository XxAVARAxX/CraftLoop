import { sql } from '@/lib/db';
import { json } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const cat = sp.get('category');
  if (cat) return json(await sql`select username, display_name, avatar_key,
      (select count(*)::int from follows where following_id = users.id) as followers
    from users where password_hash is not null and not coalesce(banned, false) and ${cat} = any(categories)
    order by followers desc limit 20`);
  const s = (sp.get('q') || '').trim().toLowerCase().replace(/^@/, '');
  if (!s) return json([]);
  const like = '%' + s + '%';
  return json(await sql`select username, display_name, avatar_key,
      (select count(*)::int from follows where following_id = users.id) as followers
    from users where password_hash is not null and not coalesce(banned, false) and (username like ${like} or lower(display_name) like ${like})
    order by followers desc limit 20`);
}
