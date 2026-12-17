'use client';
import { useEffect, useState } from 'react';
import { SubPage } from '@/components/SettingsUI';
import CategoryPicker from '@/components/CategoryPicker';
import { toast } from '@/components/Toast';
import { api, useMe, refreshMe } from '@/lib/client';

export default function Categories() {
  const { user } = useMe();
  const [sel, setSel] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (user && sel === null) setSel(user.categories || []); }, [user]);
  if (!user || sel === null) return <div className="spinner" />;
  async function save() {
    setBusy(true);
    try { await api('/api/me', { method: 'PATCH', body: { categories: sel } }); await refreshMe(); toast('Saved'); }
    catch (e) { toast(e.message); }
    setBusy(false);
  }
  return (
    <SubPage title="Your crafts">
      <p className="set-note" style={{ margin: '0 4px 14px' }}>Pick what you make or work on, up to 15. They show on your profile and help people find you.</p>
      <CategoryPicker value={sel} onChange={setSel} />
      <div className="sticky-save"><button className="btn full" onClick={save} disabled={busy}>{busy ? 'Saving…' : `Save${sel.length ? ` (${sel.length})` : ''}`}</button></div>
    </SubPage>
  );
}
