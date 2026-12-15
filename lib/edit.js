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

export function musicUrl(edit, soundUrl) {
  const m = edit?.music;
  if (!m) return null;
  if (m.id === 'own') return soundUrl || null;
  return MUSIC.some(x => x.id === m.id) ? `/music/${m.id}.mp3` : null;
}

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
  if (e.music && (e.music.id === 'own' || MUSIC.some(m => m.id === e.music.id))) out.music = { id: e.music.id, vol: num(e.music.vol, 0, 1, 0.8) };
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
