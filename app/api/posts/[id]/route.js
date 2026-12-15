import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';
import { deleteUpload } from '@/lib/storage';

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
