'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { IconX, IconShare2, IconSquarePlus } from '@tabler/icons-react';

export default function InstallPrompt() {
  const path = usePathname();
  const [show, setShow] = useState(null);
  const [evt, setEvt] = useState(null);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    let dismissed = false;
    try { dismissed = Number(localStorage.getItem('install-dismissed') || 0) > Date.now() - 7 * 864e5; } catch {}
    if (standalone || dismissed) return;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
    const onPrompt = e => { e.preventDefault(); setEvt(e); setShow('android'); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    const t = ios ? setTimeout(() => setShow('ios'), 4000) : null;
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); clearTimeout(t); };
  }, []);

  function close() {
    setShow(null);
    try { localStorage.setItem('install-dismissed', String(Date.now())); } catch {}
  }

  if (!show || path !== '/') return null;
  return (
    <div className="install" role="dialog" aria-label="Install CraftLoop">
      <img src="/icon-192.png" alt="" />
      <div style={{ flex: 1 }}>
        <b>Get the CraftLoop app</b>
        {show === 'ios'
          ? <p>Tap <IconShare2 size={15} /> Share, then <IconSquarePlus size={15} /> Add to Home Screen.</p>
          : <p>Install it on your phone for full screen.</p>}
      </div>
      {show === 'android' && <button className="btn" onClick={async () => { evt.prompt(); await evt.userChoice; close(); }}>Install</button>}
      <button onClick={close} aria-label="Close"><IconX size={20} /></button>
    </div>
  );
}
