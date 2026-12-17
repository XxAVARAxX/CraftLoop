// Song catalog: Deezer's public API (search, charts and 30-second previews).
const BASE = process.env.DEEZER_BASE || 'https://api.deezer.com';
const cache = new Map();

async function get(path, ttl) {
  const hit = cache.get(path);
  if (hit && hit.exp > Date.now()) return hit.data;
  const r = await fetch(BASE + path, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('catalog ' + r.status);
  const data = await r.json();
  if (data?.error) throw new Error('catalog error');
  cache.set(path, { data, exp: Date.now() + ttl });
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  return data;
}

const track = t => ({
  id: 'dz:' + t.id, title: t.title_short || t.title, artist: t.artist?.name || '',
  cover: t.album?.cover_medium || t.album?.cover_small || null, explicit: !!t.explicit_lyrics,
});

export async function searchSongs(q) {
  const data = q
    ? await get(`/search?limit=40&q=${encodeURIComponent(q.slice(0, 80))}`, 10 * 60e3)
    : await get('/chart/0/tracks?limit=50', 30 * 60e3);
  return (data.data || []).filter(t => t.preview && t.readable !== false).map(track);
}

export async function previewUrl(id) {
  const t = await get(`/track/${id}`, 10 * 60e3);
  return t.preview || null;
}
