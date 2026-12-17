'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import CategoryPicker from '@/components/CategoryPicker';
import { api, refreshMe } from '@/lib/client';

export default function Welcome() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get('next')?.startsWith('/') ? sp.get('next') : '/';
  const [sel, setSel] = useState([]);
  const [busy, setBusy] = useState(false);
  async function done() {
    setBusy(true);
    if (sel.length) await api('/api/me', { method: 'PATCH', body: { categories: sel } }).catch(() => {});
    await refreshMe();
    router.replace(next);
  }
  return (
    <div className="page">
      <div className="page-head">
        <span style={{ width: 44 }} />
        <h1 className="small-title">What do you make?</h1>
        <button className="icon-btn" style={{ width: 'auto', padding: '0 6px', fontWeight: 700 }} onClick={() => router.replace(next)}>Skip</button>
      </div>
      <p className="set-note" style={{ margin: '0 4px 14px' }}>Choose your crafts and trades: building, fixing, drawing, music, anything. You can change them later in Settings.</p>
      <CategoryPicker value={sel} onChange={setSel} />
      <div className="sticky-save"><button className="btn full" onClick={done} disabled={busy}>{sel.length ? `Continue with ${sel.length}` : 'Continue'}</button></div>
    </div>
  );
}
