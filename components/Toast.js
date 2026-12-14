'use client';
import { useEffect, useState } from 'react';

export function toast(text) { window.dispatchEvent(new CustomEvent('cl-toast', { detail: text })); }

export default function Toaster() {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    let t;
    const on = e => { setMsg(e.detail); clearTimeout(t); t = setTimeout(() => setMsg(null), 2200); };
    window.addEventListener('cl-toast', on);
    return () => window.removeEventListener('cl-toast', on);
  }, []);
  return msg ? <div className="toast" role="status">{msg}</div> : null;
}
