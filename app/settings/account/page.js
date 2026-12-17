'use client';
import { useState } from 'react';
import { IconId, IconKey, IconDownload, IconTrash } from '@tabler/icons-react';
import { SubPage, Group, Row } from '@/components/SettingsUI';
import Sheet from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { api, useMe } from '@/lib/client';
import { useT } from '@/lib/i18n';

export default function Account() {
  const { user } = useMe();
  const t = useT();
  const [del, setDel] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!user) return <div className="spinner" />;

  async function download() {
    try {
      const res = await fetch('/api/me/export');
      if (!res.ok) throw new Error();
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `forge-data-${user.username}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast('Your data is downloading');
    } catch { toast('Download failed. Try again.'); }
  }

  async function deleteAccount(e) {
    e.preventDefault();
    setBusy(true);
    try { await api('/api/me', { method: 'DELETE', body: { password: del } }); location.href = '/'; }
    catch (e2) { setErr(e2.message); setBusy(false); }
  }

  return (
    <SubPage title={t('account')}>
      <Group>
        <Row icon={IconId} label={t('accountInfo')} href="/settings/account/info" />
        <Row icon={IconKey} label={t('password')} href="/settings/account/password" />
        <Row icon={IconDownload} label={t('downloadData')} sub={t('downloadDataSub')} onClick={download} />
        <Row icon={IconTrash} label={t('deleteAccount')} sub="Your posts, comments and messages are deleted too." onClick={() => setDel('')} danger />
      </Group>
      {del !== null && (
        <Sheet title={t('deleteAccount')} onClose={() => { setDel(null); setErr(''); }} height="auto">
          <form onSubmit={deleteAccount}>
            <p style={{ marginBottom: 12 }}>This deletes your account, posts, comments and messages. It can’t be undone.</p>
            <input className="input" type="password" placeholder="Enter your password" value={del} onChange={e => setDel(e.target.value)} />
            {err && <p className="error">{err}</p>}
            <button className="btn danger full" disabled={!del || busy}>Delete my account</button>
          </form>
        </Sheet>
      )}
    </SubPage>
  );
}
