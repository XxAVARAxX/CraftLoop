import { sql } from '@/lib/db';
import { currentUser, json } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req, { params }) {
  const me = await currentUser();
  const { username } = await params;
  const [u] = await sql`
    select u.id, u.username, u.display_name, u.bio, u.avatar_key, u.links, u.categories,
      (select count(*)::int from follows where following_id = u.id) as followers,
      (select count(*)::int from follows where follower_id = u.id) as following,
      (select count(*)::int from likes l join posts p on p.id = l.post_id where p.user_id = u.id) as likes,
      exists(select 1 from follows where follower_id = ${me?.id || 0} and following_id = u.id) as is_following,
      exists(select 1 from follows where following_id = ${me?.id || 0} and follower_id = u.id) as follows_you,
      exists(select 1 from blocks where blocker_id = ${me?.id || 0} and blocked_id = u.id) as blocked_by_me,
      exists(select 1 from blocks where blocker_id = u.id and blocked_id = ${me?.id || 0}) as blocked_me
    from users u where u.username = ${username.toLowerCase()} and not coalesce(u.banned, false)`;
  if (!u) return json({ error: 'Not found' }, 404);
  return json({ ...u, is_me: me?.id === u.id });
}
