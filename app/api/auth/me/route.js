import { sql } from '@/lib/db';
import { currentUser, json } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await currentUser();
  if (!user) return json({ user: null, unread: 0 });
  const [{ n }] = await sql`select count(*)::int as n from messages where recipient_id = ${user.id} and read_at is null`;
  const [{ coins }] = await sql`select coins from users where id = ${user.id}`;
  return json({ user: { ...user, coins }, unread: n });
}
