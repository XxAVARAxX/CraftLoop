import { q } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const me = await currentUser();
  if (!me) return needLogin();
  return json(await q(`
    select c.other, c.body, c.created_at, c.sender_id, u.username, u.display_name, u.avatar_key,
      (select count(*)::int from messages where sender_id = c.other and recipient_id = $1 and read_at is null) as unread
    from (
      select distinct on (other) other, body, created_at, sender_id from (
        select case when sender_id = $1 then recipient_id else sender_id end as other, body, created_at, sender_id
        from messages where sender_id = $1 or recipient_id = $1) m
      order by other, created_at desc) c
    join users u on u.id = c.other
    where not coalesce(u.banned, false) and u.id not in (select blocked_id from blocks where blocker_id = $1)
    order by c.created_at desc`, [me.id]));
}
