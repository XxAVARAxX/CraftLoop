'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconX, IconRefresh, IconPhoto, IconChevronLeft, IconCameraOff } from '@tabler/icons-react';
import { useMe, loginUrl } from '@/lib/client';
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
  const [lens, setLens] = useState('main');
  const [zoom, setZoom] = useState(1);
  const [caps, setCaps] = useState({ hw: null, ultraId: null, mainId: null, scanned: false });
  const [pinching, setPinching] = useState(false);
  const [debug, setDebug] = useState(null);
  const zoomRef = useRef(1);
  const digitalRef = useRef(1);
  const capsRef = useRef(caps);
  const lensRef = useRef('main');
  const pinch = useRef(null);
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
        const { ultraId, mainId } = capsRef.current;
        const size = { width: { ideal: 1080 }, height: { ideal: 1920 } };
        const pickId = facing === 'environment' ? (lens === 'ultra' && ultraId ? ultraId : mainId) : null;
        const video = pickId ? { deviceId: { exact: pickId }, ...size } : { facingMode: facing, ...size };
        try { s = await navigator.mediaDevices.getUserMedia({ video, audio: true }); }
        catch (e) {
          if (e.name === 'NotAllowedError') throw e;
          s = await navigator.mediaDevices.getUserMedia({ video, audio: false });
        }
        if (cancelled) { s.getTracks().forEach(t => t.stop()); return; }
        const track = s.getVideoTracks()[0];
        let next = { ...capsRef.current };
        if (facing === 'environment' && !next.scanned) {
          const devs = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'videoinput' && d.label);
          const back = devs.filter(d => !FRONT.test(d.label));
          next.ultraId = (back.find(d => /ultra/i.test(d.label)) || back.find(d => ULTRA.test(d.label) && !MULTI.test(d.label)))?.deviceId || null;
          next.mainId = back.find(d => !ULTRA.test(d.label) && !TELE.test(d.label) && !MULTI.test(d.label))?.deviceId || null;
          next.scanned = devs.length > 0;
          capsRef.current = next;
          const current = track.getSettings?.().deviceId;
          if (lens === 'main' && next.mainId && current !== next.mainId) {
            s.getTracks().forEach(t => t.stop());
            setCaps(next);
            return start();
          }
        }
        streamRef.current = s;
        setCamError('');
        if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play().catch(() => {}); }
        const c = track.getCapabilities ? track.getCapabilities() : {};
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
            ultra: all.find(d => d.deviceId === next.ultraId)?.label || '-', list: all.map(d => d.label || '(no name)'),
          });
        }
        applyZoom(lens === 'ultra' ? 0.5 : Math.max(zoomRef.current, next.hw ? Math.min(next.hw.min, 1) : 1), true);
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
        t?.applyConstraints({ advanced: [{ zoom: z }] }).catch(() => {});
      });
    }
  }

  function presets() {
    const { hw, ultraId } = caps;
    const list = [];
    if (facing === 'environment' && (ultraId || (hw && hw.min < 1))) list.push(0.5);
    list.push(1);
    const max = hw ? hw.max : 5;
    if (max >= 2) list.push(2);
    if (max >= 3) list.push(3);
    if (max >= 5 && !(hw && max < 5)) list.push(5);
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

  function takePhoto() {
    const v = videoRef.current;
    if (!v?.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    const ctx = c.getContext('2d');
    if (facing === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
    const d = digitalRef.current, sw = c.width / d, sh = c.height / d;
    ctx.drawImage(v, (c.width - sw) / 2, (c.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
    c.toBlob(b => gotMedia(b, 'image/jpeg'), 'image/jpeg', 0.9);
  }

  function startRec() {
    const mime = pickMime();
    if (mime === null || !streamRef.current) { toast('Recording isn’t supported here. Use the gallery.'); return; }
    chunks.current = [];
    let src = streamRef.current;
    const v = videoRef.current;
    if ((!capsRef.current.hw || lens === 'ultra') && v?.videoWidth && HTMLCanvasElement.prototype.captureStream) {
      const c = document.createElement('canvas');
      c.width = v.videoWidth; c.height = v.videoHeight;
      const ctx = c.getContext('2d');
      const draw = () => {
        const d = digitalRef.current, sw = c.width / d, sh = c.height / d;
        ctx.drawImage(v, (c.width - sw) / 2, (c.height - sh) / 2, sw, sh, 0, 0, c.width, c.height);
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

  function onShutter() {
    if (mode === 'photo') return takePhoto();
    recording ? stopRec() : startRec();
  }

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
    setMedia(null); setSecs(0); setError(''); setProgress(null);
  }

  function post(e) {
    e.preventDefault();
    if (progress !== null) return;
    const fd = new FormData();
    const ext = media.type.split('/')[1].replace('quicktime', 'mov').replace('jpeg', 'jpg');
    fd.append('file', media.blob, media.blob.name || `craft.${ext}`);
    fd.append('caption', caption);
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

  if (media) return (
    <div className="compose">
      <div className="compose-top">
        <button onClick={retake} aria-label="Back"><IconChevronLeft size={28} /></button>
        <h1>New post</h1>
        <span style={{ width: 28 }} />
      </div>
      <div className="compose-preview">
        {media.kind === 'video' ? <video src={media.url} autoPlay loop muted playsInline /> : <img src={media.url} alt="Preview" />}
      </div>
      <form onSubmit={post} className="compose-form">
        <textarea className="input" rows={3} maxLength={2000} value={caption} onChange={e => setCaption(e.target.value)}
          placeholder="Describe your craft. Add #tags like #pottery" />
        {error && <p className="error">{error}</p>}
        <div className="compose-actions">
          <button type="button" className="btn ghost" onClick={retake} disabled={progress !== null}>Retake</button>
          <button className="btn" disabled={progress !== null}>{progress === null ? 'Post' : progress < 100 ? `Uploading ${progress}%` : 'Saving…'}</button>
        </div>
        {progress !== null && <div className="bar"><span style={{ width: progress + '%' }} /></div>}
      </form>
      {input}
    </div>
  );

  return (
    <div className="camera" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} onTouchCancel={onTouchEnd}>
      {camError
        ? <div className="cam-error"><IconCameraOff size={48} /><p>{camError}</p><button className="btn" onClick={() => fileRef.current.click()}>Open gallery</button></div>
        : <video ref={videoRef} playsInline muted autoPlay />}
      {debug && (
        <pre className="cam-debug">{`using: ${debug.using}\nlens: ${debug.lens}  zoom range: ${debug.zoom}  now: ${debug.now}\nsize: ${debug.size}\nmain: ${debug.main}\nultra: ${debug.ultra}\ncameras:\n- ${debug.list.join('\n- ')}`}</pre>
      )}
      {pinching && <div className="zoom-big">{label(zoom)}×</div>}

      <div className="cam-top">
        <button onClick={() => { stop(); router.back(); }} aria-label="Close"><IconX size={30} /></button>
        {recording && <span className="rec-time">{Math.floor(secs)}s / {MAX_SEC}s</span>}
        <button onClick={() => { zoomRef.current = 1; setLens('main'); setCaps(c => ({ ...c, hw: null })); capsRef.current = { ...capsRef.current, hw: null }; setFacing(f => f === 'user' ? 'environment' : 'user'); }} aria-label="Flip camera" disabled={recording}>
          <IconRefresh size={28} /><span>Flip</span>
        </button>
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
          <IconPhoto size={26} /><span>Gallery</span>
        </button>
        <button className={`shutter ${mode} ${recording ? 'rec' : ''}`} onClick={onShutter} disabled={!!camError}
          aria-label={mode === 'photo' ? 'Take photo' : recording ? 'Stop recording' : 'Start recording'}>
          <span />
        </button>
        <span style={{ width: 56 }} />
      </div>
      {!recording && (
        <div className="cam-modes">
          <button className={mode === 'photo' ? 'on' : ''} onClick={() => setMode('photo')}>Photo</button>
          <button className={mode === 'video' ? 'on' : ''} onClick={() => setMode('video')}>Video</button>
        </div>
      )}
      {input}
    </div>
  );
}
