import { songFile } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

// Plays a catalog song by sending the player to the song's file at its source.
export async function GET(req, { params }) {
  const { id } = await params;
  const url = await songFile(id).catch(() => null);
  if (!url) return new Response('Not found', { status: 404 });
  return new Response(null, { status: 302, headers: { location: url, 'cache-control': 'public, max-age=3600' } });
}
