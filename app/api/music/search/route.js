import { json } from '@/lib/auth';
import { searchSongs } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const q = (new URL(req.url).searchParams.get('q') || '').trim();
  try { return json({ songs: await searchSongs(q) }); }
  catch { return json({ songs: [], error: 'Songs couldn’t load right now. Try again.' }, 502); }
}
