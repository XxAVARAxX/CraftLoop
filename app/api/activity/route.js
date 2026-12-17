import { q } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const me = await currentUser();
  if (!me) return needLogin();
  return json(await q(`
    select * from (
      select 'like' as type, l.created_at, u.username, u.avatar_key, p.id as post_id, null as body
        from likes l join posts p on p.id = l.post_id join users u on u.id = l.user_id where p.user_id = $1 and l.user_id <> $1
      union all
      select 'comment', c.created_at, u.username, u.avatar_key, p.id, c.body
        from comments c join posts p on p.id = c.post_id join users u on u.id = c.user_id where p.user_id = $1 and c.user_id <> $1
      union all
      select 'gift', g.created_at, u.username, u.avatar_key, g.post_id, null
        from gifts g join users u on u.id = g.sender_id where g.receiver_id = $1
      union all
      select 'follow', f.created_at, u.username, u.avatar_key, null, null
        from follows f join users u on u.id = f.follower_id where f.following_id = $1
    ) a where username not in (select u.username from blocks b join users u on u.id = b.blocked_id where b.blocker_id = $1)
    order by created_at desc limit 60`, [me.id]));
}
