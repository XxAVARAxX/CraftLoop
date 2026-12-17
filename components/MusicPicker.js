'use client';
import { useEffect, useRef, useState } from 'react';
import { IconSearch, IconPlayerPlay, IconPlayerPause, IconUpload, IconMusicOff, IconCheck, IconMusic } from '@tabler/icons-react';
import { musicUrl } from '@/lib/edit';

const GENRES = ['Lofi', 'Chill', 'Hip-hop', 'Pop', 'Acoustic', 'Electronic', 'Piano', 'Cinematic', 'Happy', 'Rock', 'Jazz', 'Ambient'];

// Song picker shared by the editor and "Edit sound" on posted posts.
// Songs come from Openverse: free-licensed music (CC0, public domain, CC BY) from Jamendo, Freesound and Wikimedia.
export default function MusicPicker({ value, onPick, ownName, onOwnFile, soundUrl }) {
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState('Lofi');
  const [songs, setSongs] = useState(null);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState('');
  const [preview, setPreview] = useState(null);
  const audio = useRef(null);
  const file = useRef(null);
  const query = q.trim() || genre;

  useEffect(() => {
    let alive = true;
    setErr(''); setSongs(null); setPage(1);
    const t = setTimeout(async () => {
      try {
        const d = await (await fetch('/api/music/search?q=' + encodeURIComponent(query))).json();
        if (!alive) return;
        setSongs(d.songs || []); setMore((d.songs || []).length >= 15); if (d.error) setErr(d.error);
      } catch { if (alive) { setSongs([]); setErr('Songs couldn’t load right now. Try again.'); } }
    }, q ? 400 : 0);
    return () => { alive = false; clearTimeout(t); };
  }, [query]);

  async function loadMore() {
    const n = page + 1; setPage(n); setMore(false);
    try {
      const d = await (await fetch(`/api/music/search?q=${encodeURIComponent(query)}&page=${n}`)).json();
      const got = d.songs || [];
      setSongs(s => [...s, ...got.filter(x => !s.some(y => y.id === x.id))]); setMore(got.length >= 15 && n < 10);
    } catch {}
  }

  useEffect(() => () => audio.current?.pause(), []);

  function play(id, url) {
    const a = audio.current || (audio.current = new Audio());
    if (preview === id) { a.pause(); setPreview(null); return; }
    a.src = url; a.currentTime = 0; a.play().catch(() => {});
    a.onended = () => setPreview(null);
    setPreview(id);
  }
  function pick(m) {
    audio.current?.pause(); setPreview(null);
    onPick(m ? { vol: value?.vol ?? 0.8, id: m.id, title: m.title, artist: m.artist, license: m.license, cover: m.cover } : null);
  }

  const fmtD = s => s ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : '';
  const row = (m, sub) => {
    const on = value?.id === m.id;
    return (
      <div key={m.id} className={`ed-row ${on ? 'on' : ''}`} onClick={() => pick(m)} role="button" tabIndex={0}>
        <span className="mp-cover">{m.cover ? <img src={m.cover} alt="" loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; }} /> : null}<IconMusic size={20} className="mp-note" />
          <button className="mp-play" onClick={e => { e.stopPropagation(); play(m.id, musicUrl({ music: m }, soundUrl)); }} aria-label={`Preview ${m.title}`}>
            {preview === m.id ? <IconPlayerPause size={16} /> : <IconPlayerPlay size={16} />}
          </button>
        </span>
        <span>{m.title}<small>{sub}</small></span>
        {on && <IconCheck size={20} color="#FF6B3D" />}
      </div>
    );
  };

  return (
    <div className="ed-list mp">
      <label className="mp-search"><IconSearch size={18} />
        <input placeholder="Search free songs" value={q} onChange={e => setQ(e.target.value)} enterKeyHint="search" />
      </label>
      {!q && <div className="mp-genres">{GENRES.map(g => <button key={g} className={genre === g ? 'on' : ''} onClick={() => setGenre(g)}>{g}</button>)}</div>}
      {!q && <>
        <button className={`ed-row ${!value ? 'on' : ''}`} onClick={() => pick(null)}><span className="mp-cover"><IconMusicOff size={20} /></span><span>No music</span></button>
        {onOwnFile && <button className={`ed-row ${value?.id === 'own' ? 'on' : ''}`} onClick={() => file.current.click()}>
          <span className="mp-cover"><IconUpload size={20} /></span><span>{ownName || 'Upload your own sound'}<small>Only music you have the rights to</small></span>
        </button>}
        {value?.id?.startsWith('post:') && row(value, value.artist || 'Sound from a post')}
      </>}
      {songs === null ? <div className="spinner" /> : songs.map(s => row(s, [s.artist, fmtD(s.duration), s.license].filter(Boolean).join(' · ')))}
      {songs?.length === 0 && !err && <p className="ed-note">No songs found. Try another word.</p>}
      {err && <p className="ed-note">{err}</p>}
      {more && <button className="btn ghost full" style={{ marginTop: 8 }} onClick={loadMore}>More songs</button>}
      {onOwnFile && <input ref={file} type="file" accept="audio/*" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onOwnFile(f); }} />}
      <p className="mp-credit">Free-licensed music from Jamendo, Freesound and Wikimedia Commons, found with Openverse. Artists are credited on each post.</p>
    </div>
  );
}
