import { sql } from '@/lib/db';
import { currentUser, json } from '@/lib/auth';

export async function POST(req) {
  const me = await currentUser();
  const info = await req.json().catch(() => null);
  if (info) await sql`insert into camera_logs (user_id, info) values (${me?.id || null}, ${JSON.stringify(info).slice(0, 8000)}::jsonb)`;
  return json({ ok: true });
}
