'use client';
import { useEffect, useRef, useState } from 'react';
import { IconZoomOut, IconZoomIn } from '@tabler/icons-react';

// Full-screen circle cropper: drag to move, pinch or slider to zoom. Returns a 640x640 JPEG blob.
export default function AvatarCropper({ file, onCancel, onDone }) {
  const [url] = useState(() => URL.createObjectURL(file));
  const [img, setImg] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const stage = useRef(null);
  const mask = useRef(null);
  const g = useRef({});

  useEffect(() => {
    const i = new Image();
    i.onload = () => setImg(i);
    i.src = url;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  const size = () => mask.current?.getBoundingClientRect().width || 300;
  const base = () => img ? size() / Math.min(img.naturalWidth, img.naturalHeight) : 1; // cover scale at zoom 1

  function clamp(p, z = zoom) {
    if (!img) return p;
    const s = base() * z, w = img.naturalWidth * s, h = img.naturalHeight * s, m = size();
    const mx = Math.max(0, (w - m) / 2), my = Math.max(0, (h - m) / 2);
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) };
  }

  function setZ(z) { z = Math.min(5, Math.max(1, z)); setZoom(z); setPos(p => clamp(p, z)); }

  function down(e) {
    stage.current.setPointerCapture(e.pointerId);
    g.current.pts = { ...(g.current.pts || {}), [e.pointerId]: { x: e.clientX, y: e.clientY } };
    g.current.start = { pos, zoom, pts: { ...g.current.pts } };
  }
  function move(e) {
    const pts = g.current.pts;
    if (!pts?.[e.pointerId]) return;
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    const ids = Object.keys(pts), st = g.current.start;
    if (ids.length === 1) {
      const a = st.pts[ids[0]];
      if (!a) return;
      setPos(clamp({ x: st.pos.x + pts[ids[0]].x - a.x, y: st.pos.y + pts[ids[0]].y - a.y }, st.zoom));
    } else if (ids.length >= 2) {
      const d = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
      const [i, j] = ids;
      if (!st.pts[i] || !st.pts[j]) return;
      setZ(st.zoom * d(pts[i], pts[j]) / d(st.pts[i], st.pts[j]));
    }
  }
  function up(e) {
    delete g.current.pts?.[e.pointerId];
    g.current.start = { pos, zoom, pts: { ...(g.current.pts || {}) } };
  }

  function done() {
    const out = 640, m = size(), s = base() * zoom;
    const c = document.createElement('canvas');
    c.width = c.height = out;
    const ctx = c.getContext('2d');
    const sw = m / s; // source square size
    const sx = img.naturalWidth / 2 - pos.x / s - sw / 2;
    const sy = img.naturalHeight / 2 - pos.y / s - sw / 2;
    ctx.drawImage(img, sx, sy, sw, sw, 0, 0, out, out);
    c.toBlob(b => onDone(b), 'image/jpeg', 0.9);
  }

  const s = base() * zoom;
  return (
    <div className="crop" role="dialog" aria-label="Adjust photo">
      <div className="crop-head">
        <button onClick={onCancel}>Cancel</button>
        <b>Move and scale</b>
        <button className="done" onClick={done} disabled={!img}>Done</button>
      </div>
      <div className="crop-stage" ref={stage} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {img && <img src={url} alt="" style={{ width: img.naturalWidth * s, height: img.naturalHeight * s, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }} />}
        <div className="crop-mask" ref={mask} />
      </div>
      <div className="crop-foot">
        <IconZoomOut size={22} />
        <input type="range" min="1" max="5" step="0.01" value={zoom} onChange={e => setZ(Number(e.target.value))} aria-label="Zoom" />
        <IconZoomIn size={22} />
      </div>
    </div>
  );
}
