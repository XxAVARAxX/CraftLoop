import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';
import { deleteUpload, saveUpload } from '@/lib/storage';
import { cleanEdit } from '@/lib/edit';
import { verifyMusic } from '@/lib/catalog';

export async function DELETE(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { id } = await params;
  const [post] = await sql`delete from posts where id = ${id} and user_id = ${me.id} returning media_key, thumb_key, sound_key`;
  if (!post) return json({ error: 'Not found' }, 404);
  await deleteUpload(post.media_key);
  await deleteUpload(post.thumb_key);
  await deleteUpload(post.sound_key);
  return json({ ok: true });
}

// Change a post's music after it was posted (owner only).
export async function PATCH(req, { params }) {
  const me = await currentUser();
  if (!me) return needLogin();
  const { id } = await params;
  const [post] = await sql`select id, edit, sound_key from posts where id = ${Number(id) || 0} and user_id = ${me.id}`;
  if (!post) return json({ error: 'Not found' }, 404);
  const form = await req.formData();
  let music = null;
  try { music = JSON.parse(form.get('music') || 'null'); } catch {}
  const original = form.get('original');
  const sound = form.get('sound');
  const edit = { ...(post.edit || {}) };
  delete edit.music;
  let soundKey = post.sound_key;
  if (music?.id === 'own') {
    if (sound && typeof sound !== 'string') {
      if (!/^(audio|video)\//.test(sound.type || '') || sound.size > 20 * 1024 * 1024) return json({ error: 'Sound must be an audio file up to 20 MB' }, 400);
      soundKey = await saveUpload(sound, `sounds/${me.id}`);
    }
    if (!soundKey) return json({ error: 'Choose a sound file' }, 400);
  }
  if (music) edit.music = music;
  if (original === 'false') edit.original = false; else if (original === 'true') delete edit.original;
  const clean = await verifyMusic(cleanEdit(edit));
  if (soundKey !== post.sound_key && post.sound_key) await deleteUpload(post.sound_key);
  const [row] = await sql`update posts set edit = ${JSON.stringify(clean)}::jsonb, sound_key = ${soundKey} where id = ${post.id} returning edit, sound_key`;
  return json(row);
}
