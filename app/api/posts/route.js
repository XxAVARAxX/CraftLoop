import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';
import { listPosts } from '@/lib/posts';
import { saveUpload, kindOf, MAX_BYTES } from '@/lib/storage';
import { cleanEdit } from '@/lib/edit';
import { verifyMusic } from '@/lib/catalog';
import { CATEGORY_IDS } from '@/lib/categories';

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
  const cat = String(form.get('category') || '');
  const category = CATEGORY_IDS.has(cat) ? cat : null;
  let edit = {};
  try { edit = cleanEdit(JSON.parse(String(form.get('edit') || '{}'))); } catch {}
  edit = await verifyMusic(edit);
  const thumb = form.get('thumb');
  const sound = form.get('sound');
  if (sound && typeof sound !== 'string' && (!sound.type?.startsWith('audio/') && !sound.type?.startsWith('video/') || sound.size > 20 * 1024 * 1024)) return json({ error: 'Sound must be an audio file up to 20 MB' }, 400);
  const key = await saveUpload(file, `posts/${me.id}`);
  const thumbKey = thumb && typeof thumb !== 'string' && thumb.type?.startsWith('image/') && thumb.size < 5 * 1024 * 1024 ? await saveUpload(thumb, `thumbs/${me.id}`) : null;
  const soundKey = sound && typeof sound !== 'string' && edit.music?.id === 'own' ? await saveUpload(sound, `sounds/${me.id}`) : null;
  if (edit.music?.id === 'own' && !soundKey) delete edit.music;
  const [post] = await sql`insert into posts (user_id, media_key, media_type, caption, tags, edit, thumb_key, sound_key, category)
    values (${me.id}, ${key}, ${kind}, ${caption}, ${tags}, ${JSON.stringify(edit)}::jsonb, ${thumbKey}, ${soundKey}, ${category}) returning id`;
  return json(post, 201);
}
