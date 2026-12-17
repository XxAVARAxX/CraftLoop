'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconX, IconRefresh, IconPhoto, IconChevronLeft, IconCameraOff, IconBolt, IconBoltOff, IconClock, IconAspectRatio, IconMusic } from '@tabler/icons-react';
import { useMe, loginUrl } from '@/lib/client';
import { useT } from '@/lib/i18n';
import Editor, { captureFrame } from '@/components/Editor';
import { filterCss } from '@/lib/edit';
import { categoryName } from '@/lib/categories';
import CategoryPicker from '@/components/CategoryPicker';
import Sheet from '@/components/Sheet';
import PostMedia from '@/components/PostMedia';
import { toast } from '@/components/Toast';

const MAX_SEC = 60;
const FRONT = /front|vorder|avant|frontal|anteriore|ön|أمام/i;
const ULTRA = /ultra|weitwinkel|grand.?angle|gran.?angular/i;
const TELE = /tele|zoom/i;
const MULTI = /dual|triple|dreifach|double|doppel|tripla|doble|ثنائ|ثلاث/i;

function label(z) { return z < 1 ? (Math.round(z * 10) / 10).toString().replace(/^0/, '') : (Math.round(z * 10) / 10).toString(); }

function pickMime() {
  if (typeof MediaRecorder === 'undefined') return null;
  for (const t of ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']) {
    if (MediaRecorder.isTypeSupported(t)) return t;
  }
  return '';
}

export default function Upload() {
  const router = useRouter();
  const { user, loaded } = useMe();
  const t = useT();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recRef = useRef(null);
  const chunks = useRef([]);
  const fileRef = useRef(null);
  const [facing, setFacing] = useState('environment');
  const [mode, setMode] = useState('video');
  const [camError, setCamError] = useState('');
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [media, setMedia] = useState(null);
  const [caption, setCaption] = useState('');
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState('edit');
  const [category, setCategory] = useState(null);
  const [catSheet, setCatSheet] = useState(false);
  const [edited, setEdited] = useState(null); // { edit, ownSound, cover }
  const [lens, setLens] = useState('main');
  const [zoom, setZoom] = useState(1);
  const [caps, setCaps] = useState({ hw: null, ultraId: null, mainId: null, scanned: false });
  const [pinching, setPinching] = useState(false);
  const [debug, setDebug] = useState(null);
  const [flash, setFlash] = useState(false);
  const [timer, setTimer] = useState(0);
  const [ratio, setRatio] = useState('9:16');
  const [chosenSound, setChosenSound] = useState(null); // sound picked with "Use this sound"
  useEffect(() => {
    try { const m = JSON.parse(sessionStorage.getItem('meko-sound') || 'null'); if (m?.id) setChosenSound(m); } catch {}
    sessionStorage.removeItem('meko-sound');
  }, []);
  const [count, setCount] = useState(0);
  const [white, setWhite] = useState(false);
  const countRef = useRef(null);
  const ratioRef = useRef('9:16');
  const flashRef = useRef(false);
  flashRef.current = flash;
  ratioRef.current = ratio;
  const zoomRef = useRef(1);
  const digitalRef = useRef(1);
  const capsRef = useRef(caps);
  const lensRef = useRef('main');
  const pinch = useRef(null);
  const swapRef = useRef(false);
  const zoomRaf = useRef(0);
  const drawRaf = useRef(0);
  capsRef.current = caps;
  lensRef.current = lens;

  useEffect(() => { if (loaded && !user) router.replace(loginUrl()); }, [loaded, user]);

  useEffect(() => {
    if (media) return;
    let cancelled = false;
    async function start() {
      stop();
      if (!navigator.mediaDevices?.getUserMedia) { setCamError('This browser can’t open the camera. Choose from your gallery instead.'); return; }
      try {
        let s;
        const { ultraId, mainId, frontId } = capsRef.current;
        const size = swapRef.current ? { width: { ideal: 1440 }, height: { ideal: 1920 } } : { width: { ideal: 1920 }, height: { ideal: 1440 } }; // full 4:3 sensor
        const pickId = facing === 'environment' ? (lens === 'ultra' && ultraId ? ultraId : mainId) : frontId;
        // exact: a plain facingMode is only a wish, and Safari may pick the back camera for a better size match
        const tries = [
          pickId ? { deviceId: { exact: pickId }, ...size } : null,
          { facingMode: { exact: facing }, ...size },
          { facingMode: facing },
        ].filter(Boolean);
        for (const video of tries) {
          try { s = await navigator.mediaDevices.getUserMedia({ video, audio: true }); break; }
          catch (e) {
            if (e.name === 'NotAllowedError') throw e;
            try { s = await navigator.mediaDevices.getUserMedia({ video, audio: false }); break; } catch {}
          }
        }
        if (!s) throw new Error('No camera');
        if (cancelled) { s.getTracks().forEach(t => t.stop()); return; }
        const track = s.getVideoTracks()[0];
        let next = { ...capsRef.current };
        if (facing === 'environment' && !next.scanned) {
          const best = await pickBackCamera(s);
          next = { ...next, ...best, scanned: true };
          capsRef.current = next;
          const current = track.getSettings?.().deviceId;
          if (cancelled) { s.getTracks().forEach(t => t.stop()); return; }
          if (lens === 'main' && next.mainId && current !== next.mainId) {
            s.getTracks().forEach(t => t.stop());
            setCaps(next);
            return start();
          }
        }
        streamRef.current = s;
        setCamError('');
        if (videoRef.current) {
          const v = videoRef.current;
          v.srcObject = s;
          v.play().catch(() => {});
          await new Promise(r => { if (v.videoWidth) r(); else { v.onloadedmetadata = r; setTimeout(r, 1500); } });
          // Picture came sideways-shaped (wide) on an upright phone: ask for the other orientation once
          if (!swapRef.current && v.videoWidth > v.videoHeight && innerHeight > innerWidth) {
            swapRef.current = true;
            logCam('swap', { before: [v.videoWidth, v.videoHeight] });
            s.getTracks().forEach(t => t.stop());
            return start();
          }
        }
        const c = track.getCapabilities ? track.getCapabilities() : {};
        next.torch = !!c.torch;
        if (flashRef.current && c.torch) track.applyConstraints({ advanced: [{ torch: true }] }).catch(() => {});
        next.hw = lens === 'main' && c.zoom && c.zoom.max > c.zoom.min ? { min: c.zoom.min, max: c.zoom.max } : null;
        if (cancelled) return;
        capsRef.current = next;
        setCaps(next);
        if (location.search.includes('debug')) {
          const all = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'videoinput');
          const st = track.getSettings?.() || {};
          setDebug({
            using: track.label, lens, zoom: c.zoom ? `${c.zoom.min}–${c.zoom.max}` : 'none', now: st.zoom ?? '-',
            size: `${st.width}x${st.height}`, main: all.find(d => d.deviceId === next.mainId)?.label || '-',
            ultra: all.find(d => d.deviceId === next.ultraId)?.label || '-', list: window.__camInfo || all.map(d => d.label || '(no name)'),
          });
        }
        applyZoom(lens === 'ultra' ? 0.5 : Math.max(zoomRef.current, next.hw ? Math.min(next.hw.min, 1) : 1), true);
        logCam('start', { lens, facing });
      } catch (e) {
        console.error('camera', e);
        setCamError(e.name === 'NotAllowedError'
          ? 'Camera access is blocked. Allow it in your browser settings, or choose from your gallery.'
          : 'No camera found. Choose from your gallery instead.');
      }
    }
    start();
    return () => { cancelled = true; };
  }, [facing, media, lens]);

  useEffect(() => () => stop(), []);

  function logCam(event, extra = {}) {
    if (!location.search.includes('debug')) return;
    try {
      const t = streamRef.current?.getVideoTracks()[0];
      const st = t?.getSettings?.() || {};
      const c = t?.getCapabilities?.() || {};
      fetch('/api/camlog', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify({
        event, ...extra, using: t?.label, video: [videoRef.current?.videoWidth, videoRef.current?.videoHeight], screen: [innerWidth, innerHeight], deviceId: st.deviceId, zoomNow: st.zoom, zoomRange: c.zoom, size: [st.width, st.height],
        caps: capsRef.current, cams: window.__camInfo, ua: navigator.userAgent,
      }) }).catch(() => {});
    } catch {}
  }

  // Finds the best back camera. iPhones expose a combined camera (triple / dual wide) whose
  // zoom goes below 1: 0.5 = ultra wide, 1 = main, 2+ = telephoto, with automatic lens switching.
  // Names are translated into the phone's language, so pick by capabilities, not by name.
  async function pickBackCamera(openStream) {
    const devs = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'videoinput');
    try {
      if (location.search.includes('debug')) localStorage.removeItem('cl-cam3');
      const saved = JSON.parse(localStorage.getItem('cl-cam3') || 'null');
      window.__camInfo = devs.map(d => d.label);
      if (saved && devs.some(d => d.deviceId === saved.mainId)) return saved;
    } catch {}
    const openTrack = openStream.getVideoTracks()[0];
    const openId = openTrack.getSettings?.().deviceId;
    const infos = [];
    let released = false;
    for (const d of devs) {
      let c = null;
      try { c = d.getCapabilities ? d.getCapabilities() : null; } catch {}
      if (!c?.zoom) {
        if (d.deviceId === openId) c = openTrack.getCapabilities?.() || {};
        else {
          if (!released) { openStream.getVideoTracks().forEach(t => t.stop()); released = true; }
          try {
            const t = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: d.deviceId } } });
            c = t.getVideoTracks()[0].getCapabilities?.() || {};
            t.getTracks().forEach(x => x.stop());
          } catch { continue; }
        }
      }
      infos.push({ d, c });
    }
    const isBack = i => i.c.facingMode?.length ? i.c.facingMode.includes('environment') : !FRONT.test(i.d.label);
    const back = infos.filter(isBack);
    const multi = back.filter(i => i.c.zoom && i.c.zoom.min < 1).sort((a, b) => b.c.zoom.max - a.c.zoom.max)[0];
    const fronts = infos.filter(i => i.c.facingMode?.length ? i.c.facingMode.includes('user') : FRONT.test(i.d.label));
    const front = fronts.sort((a, b) => (b.c.width?.max || 0) * (b.c.height?.max || 0) - (a.c.width?.max || 0) * (a.c.height?.max || 0))[0];
    let result;
    if (multi) result = { mainId: multi.d.deviceId, ultraId: null };
    else {
      const ultra = back.find(i => /ultra/i.test(i.d.label)) || back.find(i => ULTRA.test(i.d.label) && !MULTI.test(i.d.label));
      const main = back.find(i => !ULTRA.test(i.d.label) && !TELE.test(i.d.label) && !MULTI.test(i.d.label));
      result = { mainId: main?.d.deviceId || null, ultraId: ultra?.d.deviceId || null };
    }
    result.frontId = front?.d.deviceId || null;
    try { if (result.mainId) localStorage.setItem('cl-cam3', JSON.stringify(result)); } catch {}
    window.__camInfo = infos.map(i => `${i.d.label || '?'} | ${i.c.facingMode?.join('/') || '-'} | zoom ${i.c.zoom ? i.c.zoom.min + '–' + i.c.zoom.max : 'none'} | ${i.c.width?.max || '?'}x${i.c.height?.max || '?'}${i.d.getCapabilities ? '' : ' (probed)'}`);
    return result;
  }

  function stop() {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  }

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSecs(s => {
      if (s + 0.1 >= MAX_SEC) { stopRec(); return MAX_SEC; }
      return s + 0.1;
    }), 100);
    return () => clearInterval(t);
  }, [recording]);

  function zoomRange() {
    const { hw, ultraId } = capsRef.current;
    if (lensRef.current === 'ultra') return [0.5, 0.99];
    const min = hw && hw.min < 1 ? hw.min : 1;
    const max = hw ? Math.min(hw.max, 15) : 5;
    return [min, max];
  }

  function applyZoom(z, force) {
    const [min, max] = zoomRange();
    z = Math.min(max, Math.max(min, z));
    if (!force && Math.abs(z - zoomRef.current) < 0.01) return;
    zoomRef.current = z;
    setZoom(z);
    const hw = capsRef.current.hw;
    let digital = 1;
    if (lensRef.current === 'ultra') digital = z / 0.5;
    else if (!hw) digital = z;
    digitalRef.current = digital;
    const v = videoRef.current;
    if (v) v.style.transform = `${facing === 'user' ? 'scaleX(-1) ' : ''}scale(${digital})`;
    if (hw && lensRef.current === 'main') {
      cancelAnimationFrame(zoomRaf.current);
      zoomRaf.current = requestAnimationFrame(() => {
        const t = streamRef.current?.getVideoTracks()[0];
        if (!t) return;
        t.applyConstraints({ zoom: z })
          .catch(() => t.applyConstraints({ advanced: [{ zoom: z }] }))
          .catch(() => {})
          .finally(() => logCam('zoom', { asked: z, got: t.getSettings?.().zoom }));
      });
    }
  }

  function presets() {
    const { hw, ultraId } = caps;
    const list = [];
    if (facing === 'environment' && (ultraId || (hw && hw.min < 1))) list.push(0.5);
    list.push(1);
    if (!hw) return [...list, 2, 3, 5];
    // Combined iPhone camera (zoom below 1): show iPhone-style steps .5, 1, 2, 4, 8
    const tele = facing !== 'environment' || hw.min >= 1 ? [] : [4, 8];
    for (const z of [2, ...tele]) if (z <= hw.max) list.push(z);
    if (!tele.length && hw.max >= 3 && hw.min >= 1) list.push(3);
    return list;
  }

  function pickZoom(p) {
    const { hw, ultraId } = capsRef.current;
    if (p < 1 && !(hw && hw.min < 1)) {
      if (!ultraId || recording) return;
      zoomRef.current = 0.5;
      if (lens !== 'ultra') setLens('ultra');
      else applyZoom(0.5, true);
      return;
    }
    if (lens === 'ultra') {
      if (recording) return;
      zoomRef.current = p;
      setLens('main');
      return;
    }
    applyZoom(p);
  }

  function dist(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }

  function onTouchStart(e) {
    if (e.touches.length === 2) {
      pinch.current = { d: dist(e.touches), z: zoomRef.current, raw: zoomRef.current };
      setPinching(true);
    }
  }

  function onTouchMove(e) {
    if (!pinch.current || e.touches.length !== 2) return;
    e.preventDefault();
    const raw = pinch.current.z * Math.pow(dist(e.touches) / pinch.current.d, 1.2);
    pinch.current.raw = raw;
    applyZoom(raw);
  }

  function onTouchEnd(e) {
    if (!pinch.current || e.touches.length >= 2) return;
    const { raw } = pinch.current;
    pinch.current = null;
    setPinching(false);
    if (recording) return;
    const { hw, ultraId } = capsRef.current;
    if (lens === 'main' && raw < 0.85 && ultraId && !(hw && hw.min < 1)) pickZoom(0.5);
    else if (lens === 'ultra' && raw >= 1) pickZoom(Math.min(raw, 2));
  }

  function cropRect(vw, vh) {
    const [a, b] = ratioRef.current.split(':').map(Number);
    const r = a / b;
    let w = vw, h = vh;
    if (vw / vh > r) w = vh * r; else h = vw / r;
    const d = digitalRef.current;
    w /= d; h /= d;
    return { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
  }

  function takePhoto() {
    const v = videoRef.current;
    if (!v?.videoWidth) return;
    const shot = () => {
      const r = cropRect(v.videoWidth, v.videoHeight);
      const c = document.createElement('canvas');
      c.width = Math.round(r.w); c.height = Math.round(r.h);
      const ctx = c.getContext('2d');
      if (facing === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
      ctx.drawImage(v, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
      c.toBlob(b => gotMedia(b, 'image/jpeg'), 'image/jpeg', 0.9);
    };
    if (flash && (facing === 'user' || !caps.torch)) {
      setWhite(true);
      setTimeout(() => { shot(); setWhite(false); }, 250);
    } else shot();
  }

  function flip() {
    zoomRef.current = 1;
    setLens('main');
    setCaps(c => ({ ...c, hw: null }));
    capsRef.current = { ...capsRef.current, hw: null };
    setFacing(f => f === 'user' ? 'environment' : 'user');
  }

  async function toggleFlash() {
    const on = !flash;
    setFlash(on);
    const t = streamRef.current?.getVideoTracks()[0];
    if (caps.torch && t) t.applyConstraints({ advanced: [{ torch: on }] }).catch(() => {});
    if (on && facing === 'environment' && !caps.torch) toast('This browser can’t use the flash light. Photos use a screen flash.');
  }

  function startRec() {
    const mime = pickMime();
    if (mime === null || !streamRef.current) { toast('Recording isn’t supported here. Use the gallery.'); return; }
    chunks.current = [];
    let src = streamRef.current;
    const v = videoRef.current;
    if ((!capsRef.current.hw || lens === 'ultra' || ratio !== '9:16') && v?.videoWidth && HTMLCanvasElement.prototype.captureStream) {
      const c = document.createElement('canvas');
      const r0 = cropRect(v.videoWidth, v.videoHeight);
      const k = digitalRef.current;
      c.width = Math.round(r0.w * k); c.height = Math.round(r0.h * k);
      const ctx = c.getContext('2d');
      const draw = () => {
        const r = cropRect(v.videoWidth, v.videoHeight);
        ctx.drawImage(v, r.x, r.y, r.w, r.h, 0, 0, c.width, c.height);
        drawRaf.current = requestAnimationFrame(draw);
      };
      draw();
      src = c.captureStream(30);
      streamRef.current.getAudioTracks().forEach(t => src.addTrack(t));
    }
    const rec = new MediaRecorder(src, mime ? { mimeType: mime } : undefined);
    rec.ondataavailable = e => e.data.size && chunks.current.push(e.data);
    rec.onstop = () => {
      cancelAnimationFrame(drawRaf.current);
      const type = (rec.mimeType || mime || 'video/webm').split(';')[0];
      gotMedia(new Blob(chunks.current, { type }), type);
    };
    rec.start(250);
    recRef.current = rec;
    setSecs(0);
    setRecording(true);
  }

  function stopRec() {
    setRecording(false);
    if (recRef.current?.state === 'recording') recRef.current.stop();
  }

  function gotMedia(blob, type) {
    stop();
    setMedia({ blob, type, url: URL.createObjectURL(blob), kind: type.startsWith('video') ? 'video' : 'image' });
  }

  function act() {
    if (mode === 'photo') return takePhoto();
    recording ? stopRec() : startRec();
  }

  function onShutter() {
    if (count) { clearInterval(countRef.current); setCount(0); return; }
    if (!timer || recording) return act();
    let n = timer;
    setCount(n);
    countRef.current = setInterval(() => {
      n -= 1;
      if (n <= 0) { clearInterval(countRef.current); setCount(0); act(); }
      else setCount(n);
    }, 1000);
  }

  useEffect(() => () => clearInterval(countRef.current), []);

  function onFile(e) {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    if (!/^(image|video)\//.test(f.type)) { toast('Choose a photo or video'); return; }
    if (f.size > 100 * 1024 * 1024) { toast('That file is too big (max 100 MB)'); return; }
    gotMedia(f, f.type);
  }

  function retake() {
    if (media) URL.revokeObjectURL(media.url);
    if (edited?.cover?.url) URL.revokeObjectURL(edited.cover.url);
    setMedia(null); setSecs(0); setError(''); setProgress(null); setEdited(null); setStep('edit');
  }

  async function toCompose({ edit, ownSound }) {
    let cover = null;
    if (media.kind === 'video') {
      const blob = await captureFrame(media.url, edit.cover ?? 0).catch(() => null);
      if (blob) cover = { blob, url: URL.createObjectURL(blob) };
    }
    setEdited({ edit, ownSound, cover });
    setStep('compose');
  }

  function post(e) {
    e.preventDefault();
    if (progress !== null) return;
    const fd = new FormData();
    const ext = media.type.split('/')[1].replace('quicktime', 'mov').replace('jpeg', 'jpg');
    fd.append('file', media.blob, media.blob.name || `craft.${ext}`);
    fd.append('caption', caption);
    if (category) fd.append('category', category);
    fd.append('edit', JSON.stringify(edited?.edit || {}));
    if (edited?.cover?.blob) fd.append('thumb', edited.cover.blob, 'cover.jpg');
    if (edited?.edit?.music?.id === 'own' && edited.ownSound?.file) fd.append('sound', edited.ownSound.file, edited.ownSound.file.name);
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/posts');
    xhr.upload.onprogress = ev => ev.lengthComputable && setProgress(Math.round((ev.loaded / ev.total) * 100));
    xhr.onload = () => {
      if (xhr.status < 300) { toast('Posted'); router.push('/'); }
      else { setProgress(null); try { setError(JSON.parse(xhr.responseText).error); } catch { setError('Upload failed. Try again.'); } }
    };
    xhr.onerror = () => { setProgress(null); setError('Upload failed. Check your connection.'); };
    setError('');
    setProgress(0);
    xhr.send(fd);
  }

  const input = <input ref={fileRef} type="file" accept="image/*,video/*" hidden onChange={onFile} />;

  if (media && step === 'edit') return (
    <Editor media={media} initial={edited || (chosenSound ? { edit: { texts: [], original: true, music: { vol: 0.8, ...chosenSound } } } : null)} onBack={retake} onNext={toCompose} />
  );

  if (media) return (
    <div className="compose">
      <div className="compose-top">
        <button onClick={() => setStep('edit')} aria-label="Back to editing"><IconChevronLeft size={28} /></button>
        <h1>New post</h1>
        <span style={{ width: 28 }} />
      </div>
      <form onSubmit={post} className="compose-form">
        <div className="compose-cover">
          <div onClick={() => setStep('edit')}>
            {media.kind === 'video'
              ? (edited?.cover ? <img src={edited.cover.url} alt="Cover" style={{ filter: filterCss(edited.edit.filter) }} /> : null)
              : <PostMedia kind="image" src={media.url} edit={edited?.edit || {}} playing={false} muted />}
          </div>
          <textarea className="input" rows={5} maxLength={2000} value={caption} onChange={e => setCaption(e.target.value)}
            placeholder="Describe your craft. Add #tags like #pottery" />
        </div>
        <p className="label" style={{ marginBottom: 8 }}>Category</p>
        <div className="compose-cat">
          {[...new Set([...(category ? [category] : []), ...(user?.categories || [])])].map(c => (
            <button type="button" key={c} className={`chip ${category === c ? 'on' : ''}`} onClick={() => setCategory(category === c ? null : c)}>{categoryName(c)}</button>
          ))}
          <button type="button" className="chip" onClick={() => setCatSheet(true)}>{user?.categories?.length ? 'More…' : 'Choose a category'}</button>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="compose-actions">
          <button type="button" className="btn ghost" onClick={() => setStep('edit')} disabled={progress !== null}>Edit</button>
          <button className="btn" disabled={progress !== null}>{progress === null ? 'Post' : progress < 100 ? `Uploading ${progress}%` : 'Saving…'}</button>
        </div>
        {progress !== null && <div className="bar"><span style={{ width: progress + '%' }} /></div>}
      </form>
      {input}
      {catSheet && (
        <Sheet title="Category" onClose={() => setCatSheet(false)} height="85dvh">
          <div className="list"><CategoryPicker multiple={false} value={category} onChange={c => { setCategory(c); setCatSheet(false); }} /></div>
        </Sheet>
      )}
    </div>
  );

  return (
    <div className="camera" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}>
      {camError
        ? <div className="cam-error"><IconCameraOff size={48} /><p>{camError}</p><button className="btn" onClick={() => fileRef.current.click()}>Open gallery</button></div>
        : <div className={`cam-frame r${ratio.replace(':', '-')}`}><video ref={videoRef} playsInline muted autoPlay /></div>}
      {white && <div className="cam-white" />}
      {count > 0 && <div className="cam-count">{count}</div>}
      {!camError && !recording && (
        <div className="cam-tools">
          <button onClick={flip} aria-label="Flip camera">
            <IconRefresh size={26} /><span>{t('flip')}</span>
          </button>
          <button onClick={toggleFlash} aria-label={flash ? 'Flash on' : 'Flash off'} className={flash ? 'on' : ''}>
            {flash ? <IconBolt size={26} /> : <IconBoltOff size={26} />}<span>Flash</span>
          </button>
          <button onClick={() => setTimer(t => t === 0 ? 3 : t === 3 ? 10 : 0)} aria-label="Timer" className={timer ? 'on' : ''}>
            <IconClock size={26} /><span>{timer ? timer + 's' : 'Timer'}</span>
          </button>
          <button onClick={() => setRatio(r => r === '9:16' ? '3:4' : r === '3:4' ? '1:1' : '9:16')} aria-label="Ratio">
            <IconAspectRatio size={26} /><span>{ratio}</span>
          </button>
        </div>
      )}
      {debug && (
        <pre className="cam-debug">{`using: ${debug.using}\nlens: ${debug.lens}  zoom range: ${debug.zoom}  now: ${debug.now}\nsize: ${debug.size}\nmain: ${debug.main}\nultra: ${debug.ultra}\ncameras:\n- ${debug.list.join('\n- ')}`}</pre>
      )}
      {pinching && <div className="zoom-big">{label(zoom)}×</div>}

      <div className="cam-top">
        <button onClick={() => { stop(); router.back(); }} aria-label="Close"><IconX size={30} /></button>
        {recording ? <span className="rec-time">{Math.floor(secs)}s / {MAX_SEC}s</span>
          : chosenSound ? <button className="cam-sound" onClick={() => setChosenSound(null)} aria-label="Remove sound"><IconMusic size={14} /> {chosenSound.title} <IconX size={14} /></button> : null}
        <span style={{ width: 30 }} />
      </div>

      {recording && <div className="rec-bar"><span style={{ width: (secs / MAX_SEC) * 100 + '%' }} /></div>}

      {!camError && (
        <div className="zoom-row">
          {presets().map((p, i, all) => {
            const nextP = all[i + 1] ?? Infinity;
            const on = zoom >= p - 0.001 && zoom < nextP - 0.001;
            return (
              <button key={p} className={on ? 'on' : ''} onClick={() => pickZoom(p)} aria-label={`Zoom ${p}x`}>
                {on ? label(zoom) + '×' : p === 0.5 ? '.5' : p}
              </button>
            );
          })}
        </div>
      )}
      <div className="cam-bottom">
        <button className="gallery" onClick={() => fileRef.current.click()} disabled={recording} aria-label="Open gallery">
          <IconPhoto size={26} /><span>{t('gallery')}</span>
        </button>
        <button className={`shutter ${mode} ${recording ? 'rec' : ''}`} onClick={onShutter} disabled={!!camError}
          aria-label={mode === 'photo' ? 'Take photo' : recording ? 'Stop recording' : 'Start recording'}>
          <span />
        </button>
        <span style={{ width: 56 }} />
      </div>
      {!recording && (
        <div className="cam-modes">
          <button className={mode === 'photo' ? 'on' : ''} onClick={() => setMode('photo')}>{t('photo')}</button>
          <button className={mode === 'video' ? 'on' : ''} onClick={() => setMode('video')}>{t('video')}</button>
        </div>
      )}
      {input}
    </div>
  );
}
