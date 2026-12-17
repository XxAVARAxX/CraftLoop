import { previewUrl } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

// Plays a catalog song: redirects to a fresh 30-second preview (preview links expire, so they are never stored).
export async function GET(req, { params }) {
  const { id } = await params;
  if (!/^\d{1,15}$/.test(id)) return new Response('Not found', { status: 404 });
  const url = await previewUrl(id).catch(() => null);
  if (!url) return new Response('Not found', { status: 404 });
  return Response.redirect(url, 302);
}
