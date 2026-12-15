'use client';
import { useEffect, useRef, useState } from 'react';
import { IconCut, IconLetterT, IconMusic, IconColorFilter, IconGauge, IconPhoto, IconChevronLeft, IconTrash, IconPlayerPlay, IconPlayerPause, IconUpload, IconMusicOff, IconCheck } from '@tabler/icons-react';
import PostMedia from './PostMedia';
import { FILTERS, MUSIC, SPEEDS, TEXT_COLORS, TEXT_STYLES, filterCss } from '@/lib/edit';

const MAX_LEN = 60;
const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

// Grabs evenly spaced frames from a video for the trim strip and filter previews.
async function grabFrames(url, count) {
  const v = document.createElement('video');
  v.src = url; v.muted = true; v.playsInline = true; v.preload = 'auto';
  await new Promise((r, j) => { v.onloadeddata = r; v.onerror = j; setTimeout(r, 4000); });
  const d = v.duration || 0;
  const c = document.createElement('canvas');
  const w = 72, h = Math.round(w * (v.videoHeight / (v.videoWidth || 1) || 1.6));
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const out = [];
  for (let i = 0; i < count; i++) {
    v.currentTime = Math.min(d - 0.05, (d * (i + 0.5)) / count);
    await new Promise(r => { v.onseeked = r; setTimeout(r, 1500); });
    ctx.drawImage(v, 0, 0, w, h);
    out.push(c.toDataURL('image/jpeg', 0.6));
  }
  return { frames: out, duration: d };
}

export async function captureFrame(url, time) {
  const v = document.createElement('video');
  v.src = url; v.muted = true; v.playsInline = true; v.preload = 'auto';
  await new Promise(r => { v.onloadeddata = r; setTimeout(r, 4000); });
  v.currentTime = Math.min(Math.max(0, time), (v.duration || 1) - 0.05);
  await new Promise(r => { v.onseeked = r; setTimeout(r, 2000); });
  const w = Math.min(720, v.videoWidth || 720), h = Math.round(w * (v.videoHeight / (v.videoWidth || 1)));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  c.getContext('2d').drawImage(v, 0, 0, w, h);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
}

export default function Editor({ media, initial, onBack, onNext }) {
  const isVideo = media.kind === 'video';
  const [edit, setEdit] = useState(initial?.edit || { texts: [], original: true });
  const [panel, setPanel] = useState(null);
  const [frames, setFrames] = useState([]);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [sel, setSel] = useState(null);
  const [draft, setDraft] = useState(null); // text being written: { i, t, color, style, size }
  const [ownSound, setOwnSound] = useState(initial?.ownSound || null); // { file, url, name }
  const [preview, setPreview] = useState(null);
  const pm = useRef(null);
  const stage = useRef(null);
  const drag = useRef(null);
  const previewAudio = useRef(null);
  const soundInput = useRef(null);

  useEffect(() => {
    if (!isVideo) return;
    let alive = true;
    grabFrames(media.url, 10).then(({ frames, duration }) => {
      if (!alive) return;
      setFrames(frames);
      setDuration(duration);
      setEdit(e => e.trim || !(duration > MAX_LEN) ? e : { ...e, trim: { start: 0, end: MAX_LEN } });
    }).catch(() => {});
    return () => { alive = false; };
  }, [media.url]);

  useEffect(() => () => previewAudio.current?.pause(), []);

  const set = patch => setEdit(e => ({ ...e, ...patch }));
  const trim = edit.trim || { start: 0, end: duration };
  const seek = t => { const v = pm.current?.video; if (v) v.currentTime = t; };

  function setTrim(which, value) {
    let { start, end } = trim;
    if (which === 'start') start = Math.min(value, end - 1);
    else end = Math.max(value, start + 1);
    if (end - start > MAX_LEN) { if (which === 'start') end = start + MAX_LEN; else start = end - MAX_LEN; }
    set({ trim: { start, end } });
    seek(which === 'start' ? start : Math.max(start, end - 1));
  }

  // Text: drag to move, tap to edit
  function onTextDown(e, i) {
    e.stopPropagation();
    setSel(i);
    const r = stage.current.getBoundingClientRect();
    drag.current = { i, x0: e.clientX, y0: e.clientY, moved: false, r };
    stage.current.setPointerCapture(e.pointerId);
  }
  function onMove(e) {
    const d = drag.current;
    if (!d) return;
    if (Math.abs(e.clientX - d.x0) + Math.abs(e.clientY - d.y0) > 6) d.moved = true;
    if (!d.moved) return;
    const x = Math.min(95, Math.max(5, ((e.clientX - d.r.left) / d.r.width) * 100));
    const y = Math.min(92, Math.max(8, ((e.clientY - d.r.top) / d.r.height) * 100));
    setEdit(ed => ({ ...ed, texts: ed.texts.map((t, k) => (k === d.i ? { ...t, x, y } : t)) }));
  }
  function onUp() {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved) openText(d.i);
  }

  function openText(i) {
    setPanel(null);
    const t = i == null ? { t: '', color: '#FFFFFF', style: 'classic', size: 30 } : edit.texts[i];
    setDraft({ ...t, i });
  }
  function saveText() {
    const { i, ...t } = draft;
    const texts = [...(edit.texts || [])];
    if (!t.t.trim()) { if (i != null) texts.splice(i, 1); }
    else if (i == null) texts.push({ ...t, x: 50, y: 40 + (texts.length % 4) * 8 });
    else texts[i] = { ...texts[i], ...t };
    set({ texts });
    setDraft(null); setSel(null);
  }
  function deleteText() {
    const texts = [...edit.texts];
    if (draft.i != null) texts.splice(draft.i, 1);
    set({ texts });
    setDraft(null); setSel(null);
  }

  function playPreview(id, url) {
    const a = previewAudio.current || (previewAudio.current = new Audio());
    if (preview === id) { a.pause(); setPreview(null); return; }
    a.src = url; a.currentTime = 0; a.play().catch(() => {});
    setPreview(id);
  }

  function pickMusic(id) {
    previewAudio.current?.pause(); setPreview(null);
    set({ music: id ? { id, vol: edit.music?.vol ?? 0.8 } : undefined });
  }

  function onSoundFile(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!/^(audio|video)\//.test(f.type) || f.size > 20 * 1024 * 1024) return alert('Choose an audio file up to 20 MB');
    if (ownSound) URL.revokeObjectURL(ownSound.url);
    setOwnSound({ file: f, url: URL.createObjectURL(f), name: f.name.replace(/\.[^.]+$/, '') });
    set({ music: { id: 'own', vol: edit.music?.vol ?? 0.8 } });
  }

  function togglePlay() {
    if (playing) setPlaying(false);
    else { setPlaying(true); pm.current?.play(); }
  }

  function next() {
    previewAudio.current?.pause();
    const out = { ...edit };
    if (out.trim && duration && out.trim.start <= 0.05 && out.trim.end >= duration - 0.05) delete out.trim;
    if (isVideo && out.cover == null) out.cover = trim.start;
    onNext({ edit: out, ownSound });
  }

  const tools = [
    isVideo && ['trim', 'Trim', IconCut],
    ['text', 'Text', IconLetterT],
    ['sound', 'Sound', IconMusic],
    ['filter', 'Filters', IconColorFilter],
    isVideo && ['speed', 'Speed', IconGauge],
    isVideo && ['cover', 'Cover', IconPhoto],
  ].filter(Boolean);

  const thumbs = frames.length ? frames : [media.url];
  return (
    <div className="editor">
      <div className="ed-stage" ref={stage} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        onClick={() => { if (!drag.current && !panel && isVideo) togglePlay(); setSel(null); }}>
        <PostMedia ref={pm} kind={media.kind} src={media.url} edit={edit} soundUrl={ownSound?.url}
          playing={playing && panel !== 'cover'} muted={false} onTextDown={onTextDown} selectedText={sel} />
        {isVideo && !playing && !panel && <div className="flash" style={{ animation: 'none', left: 'calc(50% - 40px)', top: 'calc(50% - 40px)' }}><IconPlayerPlay size={40} /></div>}
      </div>

      <div className="ed-top">
        <button onClick={onBack} aria-label="Back"><IconChevronLeft size={30} /></button>
        {edit.music && <span className="ed-music"><IconMusic size={14} /> {edit.music.id === 'own' ? ownSound?.name || 'Your sound' : MUSIC.find(m => m.id === edit.music.id)?.name}</span>}
        <span style={{ width: 30 }} />
      </div>

      <div className="ed-tools">
        {tools.map(([id, label, I]) => (
          <button key={id} className={panel === id ? 'on' : ''} onClick={() => (id === 'text' ? openText(null) : setPanel(panel === id ? null : id))}>
            <I size={26} /><span>{label}</span>
          </button>
        ))}
      </div>

      {!panel && !draft && (
        <div className="ed-bottom">
          <button className="btn full" onClick={next}>Next</button>
        </div>
      )}

      {panel && (
        <div className="ed-panel" onClick={e => e.stopPropagation()}>
          <div className="ed-panel-head">
            <b>{tools.find(t => t[0] === panel)?.[1]}</b>
            <button onClick={() => setPanel(null)} aria-label="Done"><IconCheck size={24} /></button>
          </div>

          {panel === 'trim' && (
            <div>
              <div className="strip">
                {thumbs.map((f, i) => <img key={i} src={f} alt="" />)}
                {duration > 0 && <div className="strip-sel" style={{ left: (trim.start / duration) * 100 + '%', width: ((trim.end - trim.start) / duration) * 100 + '%' }} />}
                <input type="range" min="0" max={duration || 1} step="0.05" value={trim.start} onChange={e => setTrim('start', Number(e.target.value))} aria-label="Start" />
                <input type="range" min="0" max={duration || 1} step="0.05" value={trim.end} onChange={e => setTrim('end', Number(e.target.value))} aria-label="End" />
              </div>
              <p className="ed-note">{fmtT(trim.start)} – {fmtT(trim.end)} · {(trim.end - trim.start).toFixed(1)} s{duration > MAX_LEN ? ` · max ${MAX_LEN} s` : ''}</p>
            </div>
          )}

          {panel === 'sound' && (
            <div className="ed-list">
              <button className={`ed-row ${!edit.music ? 'on' : ''}`} onClick={() => pickMusic(null)}><IconMusicOff size={22} /><span>No music</span></button>
              <button className={`ed-row ${edit.music?.id === 'own' ? 'on' : ''}`} onClick={() => soundInput.current.click()}>
                <IconUpload size={22} /><span>{ownSound ? ownSound.name : 'Use your own sound'}<small>From your files</small></span>
              </button>
              {MUSIC.map(m => (
                <div key={m.id} className={`ed-row ${edit.music?.id === m.id ? 'on' : ''}`} onClick={() => pickMusic(m.id)} role="button" tabIndex={0}>
                  <button className="ed-play" onClick={e => { e.stopPropagation(); playPreview(m.id, `/music/${m.id}.mp3`); }} aria-label={`Preview ${m.name}`}>
                    {preview === m.id ? <IconPlayerPause size={18} /> : <IconPlayerPlay size={18} />}
                  </button>
                  <span>{m.name}<small>{m.mood}</small></span>
                </div>
              ))}
              <input ref={soundInput} type="file" accept="audio/*" hidden onChange={onSoundFile} />
              {edit.music && (
                <label className="ed-slider">Music volume
                  <input type="range" min="0" max="1" step="0.05" value={edit.music.vol} onChange={e => set({ music: { ...edit.music, vol: Number(e.target.value) } })} />
                </label>
              )}
              {isVideo && (
                <label className="ed-switch">
                  <input type="checkbox" checked={edit.original !== false} onChange={e => set({ original: e.target.checked })} />
                  <span>Original sound of the video</span>
                </label>
              )}
            </div>
          )}

          {panel === 'filter' && (
            <div className="ed-chips">
              {FILTERS.map(f => (
                <button key={f.id} className={(edit.filter || 'none') === f.id ? 'on' : ''} onClick={() => set({ filter: f.id })}>
                  <img src={thumbs[Math.floor(thumbs.length / 2)]} alt="" style={{ filter: f.css }} />
                  <span>{f.name}</span>
                </button>
              ))}
            </div>
          )}

          {panel === 'speed' && (
            <div className="seg dark">
              {SPEEDS.map(s => <button key={s} className={(edit.speed || 1) === s ? 'on' : ''} onClick={() => set({ speed: s })}>{s}×</button>)}
            </div>
          )}

          {panel === 'cover' && (
            <div>
              <div className="strip">
                {thumbs.map((f, i) => <img key={i} src={f} alt="" />)}
                <input type="range" className="one" min={trim.start} max={trim.end || 1} step="0.05" value={edit.cover ?? trim.start}
                  onChange={e => { const t = Number(e.target.value); set({ cover: t }); seek(t); }} aria-label="Cover frame" />
              </div>
              <p className="ed-note">Slide to choose the cover shown on your profile.</p>
            </div>
          )}
        </div>
      )}

      {draft && (
        <div className="ed-text" onClick={saveText}>
          <div className="ed-text-top" onClick={e => e.stopPropagation()}>
            {draft.i != null ? <button onClick={deleteText} aria-label="Delete text"><IconTrash size={24} /></button> : <span />}
            <button className="done" onClick={saveText}>Done</button>
          </div>
          <textarea autoFocus value={draft.t} maxLength={150} placeholder="Type something" onClick={e => e.stopPropagation()}
            onChange={e => setDraft({ ...draft, t: e.target.value })}
            className={`pm-text ${draft.style}`}
            style={{ position: 'static', transform: 'none', fontSize: draft.size, color: draft.style === 'box' ? (draft.color === '#FFFFFF' ? '#111' : '#fff') : draft.color, background: draft.style === 'box' ? draft.color : 'transparent', WebkitTextStrokeColor: draft.style === 'outline' ? (draft.color === '#111111' ? '#fff' : '#111') : undefined }} />
          <div className="ed-text-tools" onClick={e => e.stopPropagation()}>
            <div className="ed-styles">
              {TEXT_STYLES.map(s => <button key={s} className={draft.style === s ? 'on' : ''} onClick={() => setDraft({ ...draft, style: s })}>{s === 'classic' ? 'Classic' : s === 'box' ? 'Box' : 'Outline'}</button>)}
            </div>
            <div className="ed-colors">
              {TEXT_COLORS.map(c => <button key={c} style={{ background: c }} className={draft.color === c ? 'on' : ''} onClick={() => setDraft({ ...draft, color: c })} aria-label={`Color ${c}`} />)}
            </div>
            <label className="ed-slider">Size
              <input type="range" min="16" max="64" value={draft.size} onChange={e => setDraft({ ...draft, size: Number(e.target.value) })} />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
