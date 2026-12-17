// Free music catalog: Openverse (openly licensed music from Jamendo, Freesound, Wikimedia Commons).
// Only licences that allow commercial use with no share-alike: CC0, public domain, CC BY.
const BASE = process.env.OPENVERSE_BASE || 'https://api.openverse.org/v1';
const UA = 'Meko/1.0 (+https://craftloop-mqcv.onrender.com)';
const cache = new Map();

async function get(path, ttl) {
  const hit = cache.get(path);
  if (hit && hit.exp > Date.now()) return hit.data;
  const headers = { accept: 'application/json', 'user-agent': UA };
  if (process.env.OPENVERSE_TOKEN) headers.authorization = 'Bearer ' + process.env.OPENVERSE_TOKEN;
  const r = await fetch(BASE + path, { headers, signal: AbortSignal.timeout(10000) });
  if (!r.ok) throw new Error('catalog ' + r.status);
  const data = await r.json();
  cache.set(path, { data, exp: Date.now() + ttl });
  if (cache.size > 800) cache.delete(cache.keys().next().value);
  return data;
}

export const GENRES = ['Lofi', 'Chill', 'Hip-hop', 'Pop', 'Acoustic', 'Electronic', 'Piano', 'Cinematic', 'Happy', 'Rock', 'Jazz', 'Ambient'];
const OK = new Set(['cc0', 'pdm', 'by']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function licenseName(t) {
  const l = String(t.license || '').toLowerCase();
  if (l === 'cc0') return 'CC0';
  if (l === 'pdm') return 'Public domain';
  return 'CC BY' + (t.license_version ? ' ' + t.license_version : '');
}

const track = t => ({
  id: 'ov:' + t.id, title: String(t.title || 'Untitled').slice(0, 120), artist: String(t.creator || 'Unknown artist').slice(0, 120),
  cover: t.thumbnail || null, license: licenseName(t), licenseUrl: t.license_url || null, source: t.source || null,
  duration: t.duration ? Math.round(t.duration / 1000) : null,
});

export async function searchSongs(q, page = 1) {
  const query = (q || 'lofi').slice(0, 80);
  const p = Math.min(Math.max(1, Number(page) || 1), 10);
  const data = await get(`/audio/?q=${encodeURIComponent(query)}&license=cc0,pdm,by&category=music&mature=false&filter_dead=true&page_size=20&page=${p}`, 60 * 60e3);
  return (data.results || []).filter(t => OK.has(String(t.license).toLowerCase()) && t.url && UUID.test(t.id)).map(track);
}

export async function songFile(id) {
  if (!UUID.test(id)) return null;
  const t = await get(`/audio/${id}/`, 6 * 60 * 60e3);
  if (!OK.has(String(t.license).toLowerCase()) || !/^https?:\/\//.test(t.url || '')) return null;
  return t.url;
}

// Re-reads a catalog song's real title, artist and licence when a post is saved, so they can't be faked.
export async function verifyMusic(edit) {
  const m = edit?.music;
  if (!m || !String(m.id).startsWith('ov:')) return edit;
  const id = m.id.slice(3);
  try {
    if (!UUID.test(id)) throw 0;
    const t = await get(`/audio/${id}/`, 6 * 60 * 60e3);
    if (!OK.has(String(t.license).toLowerCase())) throw 0;
    const s = track(t);
    edit.music = { ...m, title: s.title, artist: s.artist, license: s.license, ...(s.cover ? { cover: s.cover } : {}) };
  } catch { delete edit.music; }
  return edit;
}
