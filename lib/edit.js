// Shared post-edit model. Edits are stored as data and applied when the post plays,
// so trimming, text, filters, speed and music work instantly on every phone.

export const FILTERS = [
  { id: 'none', name: 'Normal', css: 'none' },
  { id: 'warm', name: 'Warm', css: 'sepia(.25) saturate(1.3) contrast(1.05)' },
  { id: 'cool', name: 'Cool', css: 'hue-rotate(-12deg) saturate(1.1) brightness(1.03)' },
  { id: 'vivid', name: 'Vivid', css: 'saturate(1.7) contrast(1.1)' },
  { id: 'fade', name: 'Fade', css: 'contrast(.85) brightness(1.1) saturate(.8)' },
  { id: 'vintage', name: 'Vintage', css: 'sepia(.55) contrast(1.1) brightness(.95) saturate(.9)' },
  { id: 'drama', name: 'Drama', css: 'contrast(1.4) saturate(1.2) brightness(.9)' },
  { id: 'mono', name: 'B&W', css: 'grayscale(1) contrast(1.15)' },
  { id: 'noir', name: 'Noir', css: 'grayscale(1) contrast(1.6) brightness(.85)' },
  { id: 'dream', name: 'Dream', css: 'saturate(1.3) brightness(1.08) hue-rotate(8deg) blur(.3px)' },
];

export const MUSIC = [
  { id: 'workshop-lofi', name: 'Workshop Lofi', mood: 'Chill · 84 BPM' },
  { id: 'sunny-studio', name: 'Sunny Studio', mood: 'Happy · 112 BPM' },
  { id: 'clay-dreams', name: 'Clay Dreams', mood: 'Calm · 70 BPM' },
  { id: 'maker-beat', name: 'Maker Beat', mood: 'Hip-hop · 92 BPM' },
  { id: 'bright-loop', name: 'Bright Loop', mood: 'Dance · 122 BPM' },
  { id: 'calm-stitch', name: 'Calm Stitch', mood: 'Soft · 96 BPM' },
];

export const SPEEDS = [0.5, 1, 1.5, 2];
export const TEXT_STYLES = ['classic', 'box', 'outline'];
export const TEXT_COLORS = ['#FFFFFF', '#111111', '#FF6B3D', '#3DD6C4', '#FFC93C', '#FF4D8D', '#7B61FF'];

export function filterCss(id) { return (FILTERS.find(f => f.id === id) || FILTERS[0]).css; }

// Music ids: built-in loop name (old posts), 'own' (uploaded file), 'ov:<uuid>' (free catalog song), 'post:<id>' (another post's sound).
const CATALOG_RE = /^ov:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, POST_RE = /^post:\d{1,10}$/;
export const isBuiltIn = id => MUSIC.some(x => x.id === id);

export function musicUrl(edit, soundUrl) {
  const m = edit?.music;
  if (!m) return null;
  if (m.id === 'own') return soundUrl || null;
  if (CATALOG_RE.test(m.id)) return `/api/music/${m.id.slice(3)}`;
  if (POST_RE.test(m.id)) return `/api/sound/${m.id.slice(5)}`;
  return isBuiltIn(m.id) ? `/music/${m.id}.mp3` : null;
}

// Title / artist / cover for showing a post's sound.
export function musicInfo(music, username) {
  if (!music) return null;
  const b = MUSIC.find(x => x.id === music.id);
  if (b) return { title: b.name, artist: 'Meko Originals' };
  if (music.id === 'own') return { title: music.title || 'Original sound', artist: username ? '@' + username : '' };
  return { title: music.title || 'Original sound', artist: music.artist || '', cover: music.cover, license: music.license };
}

// Link to the sound's page, where people can see all posts with it and use it themselves.
export function soundId(post) {
  const m = post?.edit?.music;
  if (m && m.id !== 'own') return m.id;
  if (m?.id === 'own' || post?.media_type === 'video') return 'post:' + post.id;
  return null;
}

const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : undefined);

const num = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);

export function cleanEdit(e) {
  if (!e || typeof e !== 'object') return {};
  const out = {};
  if (e.trim) {
    const start = num(e.trim.start, 0, 3600, 0), end = num(e.trim.end, 0, 3600, 0);
    if (end > start + 0.3) out.trim = { start, end };
  }
  if (SPEEDS.includes(e.speed) && e.speed !== 1) out.speed = e.speed;
  if (FILTERS.some(f => f.id === e.filter) && e.filter !== 'none') out.filter = e.filter;
  if (e.original === false) out.original = false;
  const m = e.music;
  if (m && (m.id === 'own' || isBuiltIn(m.id) || CATALOG_RE.test(m.id) || POST_RE.test(m.id))) {
    out.music = { id: m.id, vol: num(m.vol, 0, 1, 0.8) };
    if (!isBuiltIn(m.id)) {
      const title = str(m.title, 120), artist = str(m.artist, 120), license = str(m.license, 40), cover = str(m.cover, 300);
      if (title) out.music.title = title;
      if (artist) out.music.artist = artist;
      if (license && CATALOG_RE.test(m.id)) out.music.license = license;
      if (cover && /^https:\/\/api\.openverse\.org\//.test(cover)) out.music.cover = cover;
    }
  }
  if (typeof e.cover === 'number') out.cover = num(e.cover, 0, 3600, 0);
  if (Array.isArray(e.texts)) {
    out.texts = e.texts.slice(0, 10).map(t => ({
      t: String(t.t || '').slice(0, 150),
      x: num(t.x, 0, 100, 50), y: num(t.y, 0, 100, 50), size: num(t.size, 14, 72, 28),
      color: TEXT_COLORS.includes(t.color) ? t.color : '#FFFFFF',
      style: TEXT_STYLES.includes(t.style) ? t.style : 'classic',
    })).filter(t => t.t.trim());
    if (!out.texts.length) delete out.texts;
  }
  return out;
}
