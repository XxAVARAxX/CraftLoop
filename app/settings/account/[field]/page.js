'use client';
import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconAt, IconMail, IconPhone } from '@tabler/icons-react';
import { SubPage, Group, Row } from '@/components/SettingsUI';
import { toast } from '@/components/Toast';
import { api, useMe, refreshMe } from '@/lib/client';
import { useT } from '@/lib/i18n';

export default function AccountField({ params }) {
  const { field } = use(params);
  const router = useRouter();
  const { user } = useMe();
  const t = useT();
  const [v, setV] = useState('');
  const [pw, setPw] = useState({ current: '', next: '', again: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    setV(field === 'username' ? user.username : field === 'email' ? user.email || '' : field === 'phone' ? user.phone || '' : '');
  }, [user?.id, field]);

  if (!user) return <div className="spinner" />;

  if (field === 'info') return (
    <SubPage title={t('accountInfo')}>
      <Group>
        <Row icon={IconAt} label={t('username')} value={'@' + user.username} href="/settings/account/username" />
        <Row icon={IconMail} label={t('email')} value={user.email || t('notSet')} href="/settings/account/email" />
        <Row icon={IconPhone} label={t('phone')} value={user.phone || t('notSet')} href="/settings/account/phone" />
      </Group>
    </SubPage>
  );

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      if (field === 'password') {
        if (pw.next !== pw.again) throw new Error('The new passwords don’t match');
        await api('/api/me/password', { method: 'POST', body: { current: pw.current, next: pw.next } });
      } else if (field === 'email') {
        await api('/api/me/email', { method: 'POST', body: { email: v, password: pw.current } });
      } else {
        await api('/api/me', { method: 'PATCH', body: { [field]: v } });
      }
      await refreshMe();
      toast(t('saved'));
      router.back();
    } catch (e2) { setErr(e2.message); }
    setBusy(false);
  }

  const titles = { username: t('username'), email: t('email'), phone: t('phone'), password: t('password') };
  const notes = {
    username: 'Letters, numbers, dots and underscores, 3–24 characters. Your profile link changes too.',
    email: 'Used to log in. Enter your password to confirm the change.',
    phone: 'Only you can see your phone number. Include your country code, like +49.',
    password: 'Use at least 8 characters.',
  };
  if (!titles[field]) return <SubPage title="Not found"><p className="muted center pad">This page doesn’t exist.</p></SubPage>;

  return (
    <SubPage title={titles[field]}>
      <form className="set-form" onSubmit={submit}>
        {field === 'password' ? (
          <>
            <input className="input" type="password" autoComplete="current-password" placeholder="Current password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} />
            <input className="input" type="password" autoComplete="new-password" placeholder="New password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} />
            <input className="input" type="password" autoComplete="new-password" placeholder="Confirm new password" value={pw.again} onChange={e => setPw({ ...pw, again: e.target.value })} />
          </>
        ) : (
          <>
            <input className="input" autoFocus value={v} autoCapitalize="none"
              type={field === 'email' ? 'email' : field === 'phone' ? 'tel' : 'text'}
              placeholder={field === 'phone' ? '+49 176 1234567' : titles[field]}
              onChange={e => setV(field === 'username' ? e.target.value.toLowerCase() : e.target.value)} />
            {field === 'email' && <input className="input" type="password" autoComplete="current-password" placeholder="Your password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} />}
          </>
        )}
        <p className="set-note" style={{ marginBottom: 12 }}>{notes[field]}</p>
        {err && <p className="error">{err}</p>}
        <button className="btn full" disabled={busy}>{busy ? 'Saving…' : t('save')}</button>
      </form>
    </SubPage>
  );
}
