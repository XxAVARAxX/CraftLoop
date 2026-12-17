import { sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Plays another post's sound: its uploaded sound, or the audio of its video.
export async function GET(req, { params }) {
  const { id } = await params;
  const [p] = await sql`select media_key, media_type, sound_key, edit from posts where id = ${Number(id) || 0} and not coalesce(hidden, false)`;
  if (!p) return new Response('Not found', { status: 404 });
  const key = p.edit?.music?.id === 'own' && p.sound_key ? p.sound_key : p.media_type === 'video' ? p.media_key : null;
  if (!key) return new Response('Not found', { status: 404 });
  return new Response(null, { status: 302, headers: { location: '/api/media/' + key } });
}
