'use client';
import { useEffect, useRef, useState } from 'react';
import { IconPlayerPlay, IconPlayerPause, IconUpload, IconMusicOff, IconCheck, IconMusic } from '@tabler/icons-react';
import { MUSIC, musicUrl } from '@/lib/edit';

// Song picker shared by the editor and "Edit sound" on posted posts. Only copyright-free music.
export default function MusicPicker({ value, onPick, ownName, onOwnFile, soundUrl }) {
  const [preview, setPreview] = useState(null);
  const audio = useRef(null);
  const file = useRef(null);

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

  const row = (m, sub) => {
    const on = value?.id === m.id;
    return (
      <div key={m.id} className={`ed-row ${on ? 'on' : ''}`} onClick={() => pick(m)} role="button" tabIndex={0}>
        <span className="mp-cover"><IconMusic size={20} />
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
      <button className={`ed-row ${!value ? 'on' : ''}`} onClick={() => pick(null)}><span className="mp-cover"><IconMusicOff size={20} /></span><span>No music</span></button>
      {onOwnFile && <button className={`ed-row ${value?.id === 'own' ? 'on' : ''}`} onClick={() => file.current.click()}>
        <span className="mp-cover"><IconUpload size={20} /></span><span>{ownName || 'Upload your own sound'}<small>Only music you have the rights to</small></span>
      </button>}
      {value?.id?.startsWith('post:') && row(value, value.artist || 'Sound from a post')}
      <p className="mp-h">Meko Originals · free to use</p>
      {MUSIC.map(m => row({ id: m.id, title: m.name }, m.mood))}
      {onOwnFile && <input ref={file} type="file" accept="audio/*" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) onOwnFile(f); }} />}
    </div>
  );
}
