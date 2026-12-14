import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const me = await currentUser();
  if (!me) return needLogin();
  return json(await sql`select u.username, u.display_name, u.avatar_key from blocks b join users u on u.id = b.blocked_id
    where b.blocker_id = ${me.id} order by b.created_at desc`);
}
