import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';

export async function POST(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { id } = await params;
  const [g] = await sql`update gifts set opened_at = coalesce(opened_at, now()) where id = ${id} and receiver_id = ${me.id} returning amount`;
  if (!g) return json({ error: 'Not found' }, 404);
  return json({ amount: g.amount });
}
