import { sql } from '@/lib/db';
import { json } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const { username } = await params;
  const type = new URL(req.url).searchParams.get('type');
  const rows = type === 'following'
    ? await sql`select u.username, u.display_name, u.avatar_key from follows f join users u on u.id = f.following_id
        where f.follower_id = (select id from users where username = ${username}) order by f.created_at desc`
    : await sql`select u.username, u.display_name, u.avatar_key from follows f join users u on u.id = f.follower_id
        where f.following_id = (select id from users where username = ${username}) order by f.created_at desc`;
  return json(rows);
}
