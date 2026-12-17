import { json } from '@/lib/auth';
import { searchSongs, GENRES } from '@/lib/catalog';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const sp = new URL(req.url).searchParams;
  const q = (sp.get('q') || '').trim();
  try { return json({ songs: await searchSongs(q, sp.get('page')), genres: GENRES }); }
  catch { return json({ songs: [], genres: GENRES, error: 'Songs couldn’t load right now. Try again.' }, 502); }
}
