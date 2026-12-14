import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';
import { listPosts } from '@/lib/posts';
import { saveUpload, kindOf, MAX_BYTES } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const me = await currentUser();
  const p = Object.fromEntries(new URL(req.url).searchParams);
  if ((p.feed === 'following' || p.saved || p.liked) && !me) return json([]);
  return json(await listPosts(me, p));
}

export async function POST(req) {
  const me = await currentUser();
  if (!me) return needLogin();
  const form = await req.formData();
  const file = form.get('file');
  if (!file || typeof file === 'string') return json({ error: 'Add a photo or video' }, 400);
  const kind = kindOf(file.type);
  if (!kind) return json({ error: 'Only photos and videos can be posted' }, 400);
  if (file.size > MAX_BYTES) return json({ error: 'File is too big (max 100 MB)' }, 400);
  const caption = String(form.get('caption') || '').slice(0, 2000);
  const tags = [...new Set((String(form.get('tags') || '') + ' ' + (caption.match(/#[\w]+/g) || []).join(' '))
    .split(/[\s,#]+/).map(t => t.toLowerCase()).filter(Boolean))].slice(0, 15);
  const key = await saveUpload(file, `posts/${me.id}`);
  const [post] = await sql`insert into posts (user_id, media_key, media_type, caption, tags)
    values (${me.id}, ${key}, ${kind}, ${caption}, ${tags}) returning id`;
  return json(post, 201);
}
