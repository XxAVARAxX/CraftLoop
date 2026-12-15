import { q, sql } from '@/lib/db';
import { currentUser, json } from '@/lib/auth';
import { deleteUpload } from '@/lib/storage';

export const dynamic = 'force-dynamic';

async function admin() {
  const me = await currentUser();
  return me?.is_admin ? me : null;
}

export async function GET() {
  if (!(await admin())) return json({ error: 'Not allowed' }, 403);
  return json(await q(`
    select r.target_type, r.target_id, count(*)::int as reports, array_agg(distinct r.reason) as reasons, max(r.created_at) as last,
      p.media_key, p.media_type, p.caption, p.hidden,
      c.body as comment,
      coalesce(pu.username, cu.username, tu.username) as owner
    from reports r
      left join posts p on r.target_type = 'post' and p.id = r.target_id
      left join users pu on pu.id = p.user_id
      left join comments c on r.target_type = 'comment' and c.id = r.target_id
      left join users cu on cu.id = c.user_id
      left join users tu on r.target_type = 'user' and tu.id = r.target_id
    where r.status = 'open'
    group by r.target_type, r.target_id, p.media_key, p.media_type, p.caption, p.hidden, c.body, pu.username, cu.username, tu.username
    order by last desc limit 100`));
}

export async function POST(req) {
  if (!(await admin())) return json({ error: 'Not allowed' }, 403);
  const { action, type, id, owner } = await req.json();
  if (action === 'remove') {
    if (type === 'post') {
      const [p] = await sql`delete from posts where id = ${id} returning media_key, thumb_key, sound_key`;
      if (p) { await deleteUpload(p.media_key); await deleteUpload(p.thumb_key); await deleteUpload(p.sound_key); }
    }
    if (type === 'comment') await sql`delete from comments where id = ${id}`;
  }
  if (action === 'ban' && owner) {
    await sql`update users set banned = true where username = ${owner}`;
    await sql`delete from sessions where user_id = (select id from users where username = ${owner})`;
  }
  if (action === 'restore' && type === 'post') await sql`update posts set hidden = false where id = ${id}`;
  await sql`update reports set status = 'resolved' where target_type = ${type} and target_id = ${id} and status = 'open'`;
  return json({ ok: true });
}
