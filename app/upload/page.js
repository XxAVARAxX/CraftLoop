'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconX, IconRefresh, IconPhoto, IconChevronLeft, IconCameraOff } from '@tabler/icons-react';
import { useMe, loginUrl } from '@/lib/client';
import { toast } from '@/components/Toast';

const MAX_SEC = 60;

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

  useEffect(() => { if (loaded && !user) router.replace(loginUrl()); }, [loaded, user]);

  useEffect(() => {
    if (media) return;
    let cancelled = false;
    async function start() {
      stop();
      if (!navigator.mediaDevices?.getUserMedia) { setCamError('This browser can’t open the camera. Choose from your gallery instead.'); return; }
      try {
        let s;
        try { s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1080 }, height: { ideal: 1920 } }, audio: true }); }
        catch (e) {
          if (e.name === 'NotAllowedError') throw e;
          s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing }, audio: false });
        }
        if (cancelled) { s.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = s;
        setCamError('');
        if (videoRef.current) { videoRef.current.srcObject = s; videoRef.current.play().catch(() => {}); }
      } catch (e) {
        setCamError(e.name === 'NotAllowedError'
          ? 'Camera access is blocked. Allow it in your browser settings, or choose from your gallery.'
          : 'No camera found. Choose from your gallery instead.');
      }
    }
    start();
    return () => { cancelled = true; };
  }, [facing, media]);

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

  function takePhoto() {
    const v = videoRef.current;
    if (!v?.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth; c.height = v.videoHeight;
    const ctx = c.getContext('2d');
    if (facing === 'user') { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(v, 0, 0);
    c.toBlob(b => gotMedia(b, 'image/jpeg'), 'image/jpeg', 0.9);
  }

  function startRec() {
    const mime = pickMime();
    if (mime === null || !streamRef.current) { toast('Recording isn’t supported here. Use the gallery.'); return; }
    chunks.current = [];
    const rec = new MediaRecorder(streamRef.current, mime ? { mimeType: mime } : undefined);
    rec.ondataavailable = e => e.data.size && chunks.current.push(e.data);
    rec.onstop = () => {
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
    <div className="camera">
      {camError
        ? <div className="cam-error"><IconCameraOff size={48} /><p>{camError}</p><button className="btn" onClick={() => fileRef.current.click()}>Open gallery</button></div>
        : <video ref={videoRef} playsInline muted autoPlay className={facing === 'user' ? 'mirror' : ''} />}

      <div className="cam-top">
        <button onClick={() => { stop(); router.back(); }} aria-label="Close"><IconX size={30} /></button>
        {recording && <span className="rec-time">{Math.floor(secs)}s / {MAX_SEC}s</span>}
        <button onClick={() => setFacing(f => f === 'user' ? 'environment' : 'user')} aria-label="Flip camera" disabled={recording}>
          <IconRefresh size={28} /><span>Flip</span>
        </button>
      </div>

      {recording && <div className="rec-bar"><span style={{ width: (secs / MAX_SEC) * 100 + '%' }} /></div>}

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
