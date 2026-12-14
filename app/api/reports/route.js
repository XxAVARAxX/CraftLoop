import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';
import { REASONS } from '@/lib/reasons';

const HIDE_AFTER = 3;

export async function POST(req) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { type, id, reason, details = '' } = await req.json();
  if (!['post', 'comment', 'user'].includes(type) || !REASONS.includes(reason)) return json({ error: 'Choose a reason' }, 400);
  const target = Number(id);
  await sql`insert into reports (reporter_id, target_type, target_id, reason, details)
    values (${me.id}, ${type}, ${target}, ${reason}, ${String(details).slice(0, 500)}) on conflict do nothing`;
  if (type === 'post') {
    const [{ n }] = await sql`select count(distinct reporter_id)::int as n from reports where target_type = 'post' and target_id = ${target} and status = 'open'`;
    if (n >= HIDE_AFTER) await sql`update posts set hidden = true where id = ${target}`;
  }
  return json({ ok: true });
}
