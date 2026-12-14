import { sql } from '@/lib/db';
import { currentUser, json, needLogin } from '@/lib/auth';
import { saveUpload, deleteUpload } from '@/lib/storage';

export async function POST(req) {
  const me = await currentUser();
  if (!me) return needLogin();
  const file = (await req.formData()).get('file');
  if (!file || !file.type?.startsWith('image/')) return json({ error: 'Choose a photo' }, 400);
  if (file.size > 10 * 1024 * 1024) return json({ error: 'Photo is too big (max 10 MB)' }, 400);
  const key = await saveUpload(file, `avatars/${me.id}`);
  await sql`update users set avatar_key = ${key} where id = ${me.id}`;
  await deleteUpload(me.avatar_key);
  return json({ avatar_key: key });
}
