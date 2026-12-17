'use client';
import { useEffect, useRef, useState } from 'react';
import { IconSearch, IconPlayerPlay, IconPlayerPause, IconUpload, IconMusicOff, IconCheck, IconMusic } from '@tabler/icons-react';
import { MUSIC, musicUrl } from '@/lib/edit';

// Song picker shared by the editor and "Edit sound" on posted posts.
export default function MusicPicker({ value, onPick, ownName, onOwnFile, soundUrl }) {
  const [q, setQ] = useState('');
  const [songs, setSongs] = useState(null);
  const [err, setErr] = useState('');
  const [preview, setPreview] = useState(null);
  const audio = useRef(null);
  const file = useRef(null);

  useEffect(() => {
    let alive = true;
    setErr('');
    const t = setTimeout(async () => {
      try {
        const r = await fetch('/api/music/search?q=' + encodeURIComponent(q.trim()));
        const d = await r.json();
        if (!alive) return;
        setSongs(d.songs || []); if (d.error) setErr(d.error);
      } catch { if (alive) { setSongs([]); setErr('Songs couldn’t load right now. Try again.'); } }
    }, q ? 350 : 0);
    return () => { alive = false; clearTimeout(t); };
  }, [q]);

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
    onPick(m ? { vol: value?.vol ?? 0.8, ...m } : null);
  }

  const row = (m, sub, cover) => {
    const on = value?.id === m.id;
    return (
      <div key={m.id} className={`ed-row ${on ? 'on' : ''}`} onClick={() => pick(m)} role="button" tabIndex={0}>
        <span className="mp-cover">{cover ? <img src={cover} alt="" /> : <IconMusic size={20} />}
          <button className="mp-play" onClick={e => { e.stopPropagation(); play(m.id, musicUrl({ music: m }, soundUrl)); }} aria-label={`Preview ${m.title || m.name}`}>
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
        <input placeholder="Search songs or artists" value={q} onChange={e => setQ(e.target.value)} enterKeyHint="search" />
      </label>
      {!q && <>
        <button className={`ed-row ${!value ? 'on' : ''}`} onClick={() => pick(null)}><span className="mp-cover"><IconMusicOff size={20} /></span><span>No music</span></button>
        {onOwnFile && <button className={`ed-row ${value?.id === 'own' ? 'on' : ''}`} onClick={() => file.current.click()}>
          <span className="mp-cover"><IconUpload size={20} /></span><span>{ownName || 'Upload your own song'}<small>From your phone</small></span>
        </button>}
        {value && value.id.startsWith('post:') && row(value, value.artist || 'Sound from a post', value.cover)}
      </>}
      <p className="mp-h">{q ? 'Results' : 'Trending songs'}</p>
      {songs === null ? <div className="spinner" /> : songs.map(s => row(s, s.artist + (s.explicit ? ' · Explicit' : ''), s.cover))}
      {songs?.length === 0 && !err && <p className="ed-note">No songs found.</p>}
      {err && <p className="ed-note">{err}</p>}
      {!q && <>
        <p className="mp-h">Meko Originals</p>
        {MUSIC.map(m => row({ id: m.id, title: m.name }, m.mood))}
      </>}
      {onOwnFile && <input ref={file} type="file" accept="audio/*" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onOwnFile(f); }} />}
      {songs?.length > 0 && <p className="mp-credit">Song previews by Deezer</p>}
    </div>
  );
}
