'use client';
import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { filterCss, musicUrl } from '@/lib/edit';

// Plays a post with its edits applied: trim loop, speed, filter, text overlays and music.
const PostMedia = forwardRef(function PostMedia({ kind, src, poster, edit = {}, soundUrl, playing, muted, onTextDown, selectedText, children }, ref) {
  const video = useRef(null);
  const audio = useRef(null);
  const trim = edit.trim;
  const music = musicUrl(edit, soundUrl);
  const originalOff = edit.original === false;

  useImperativeHandle(ref, () => ({
    get video() { return video.current; },
    get audio() { return audio.current; },
    play() {
      video.current?.play().catch(() => {});
      if (!muted) audio.current?.play().catch(() => {});
    },
    restart() {
      const v = video.current;
      if (v) v.currentTime = trim?.start || 0;
      if (audio.current) audio.current.currentTime = 0;
    },
  }));

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.playbackRate = edit.speed || 1;
    v.defaultPlaybackRate = edit.speed || 1;
  }, [edit.speed, src]);

  useEffect(() => {
    const v = video.current, a = audio.current;
    if (v) {
      v.muted = muted || originalOff;
      if (playing) v.play().catch(() => {}); else v.pause();
    }
    if (a) {
      a.volume = edit.music?.vol ?? 0.8;
      if (playing && !muted) a.play().catch(() => {}); else a.pause();
    }
  }, [playing, muted, originalOff, music, edit.music?.vol]);

  useEffect(() => {
    const v = video.current;
    if (!v || !trim) return;
    const start = () => { if (v.currentTime < trim.start - 0.05 || v.currentTime > trim.end) v.currentTime = trim.start; };
    const tick = () => {
      if (v.currentTime >= trim.end) {
        v.currentTime = trim.start;
        if (audio.current) audio.current.currentTime = 0;
        if (playing) v.play().catch(() => {});
      }
    };
    v.addEventListener('loadedmetadata', start);
    v.addEventListener('timeupdate', tick);
    if (v.readyState >= 1) start();
    return () => { v.removeEventListener('loadedmetadata', start); v.removeEventListener('timeupdate', tick); };
  }, [trim?.start, trim?.end, src, playing]);

  useEffect(() => {
    const v = video.current;
    if (!v || trim) return;
    const onLoop = () => { if (v.currentTime < 0.3 && audio.current) audio.current.currentTime = 0; };
    v.addEventListener('seeked', onLoop);
    return () => v.removeEventListener('seeked', onLoop);
  }, [trim, src]);

  const filter = filterCss(edit.filter);
  return (
    <div className="pm">
      {kind === 'video'
        ? <video ref={video} src={src} poster={poster || undefined} loop={!trim} muted playsInline preload="metadata" style={{ filter }} />
        : <img src={src} alt="" style={{ filter }} draggable={false} />}
      {music && <audio ref={audio} src={music} loop preload="auto" />}
      {edit.texts?.map((t, i) => (
        <div key={i} className={`pm-text ${t.style} ${selectedText === i ? 'sel' : ''}`}
          style={{ left: t.x + '%', top: t.y + '%', fontSize: t.size, color: t.style === 'box' ? (t.color === '#FFFFFF' ? '#111' : '#fff') : t.color,
            background: t.style === 'box' ? t.color : undefined, WebkitTextStrokeColor: t.style === 'outline' ? (t.color === '#111111' ? '#fff' : '#111') : undefined }}
          onPointerDown={onTextDown ? e => onTextDown(e, i) : undefined}>
          {t.t}
        </div>
      ))}
      {children}
    </div>
  );
});

export default PostMedia;
