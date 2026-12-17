'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconCamera, IconPlus, IconX, IconAt } from '@tabler/icons-react';
import Avatar from '@/components/Avatar';
import AvatarCropper from '@/components/AvatarCropper';
import { SubPage, Group, Row } from '@/components/SettingsUI';
import { toast } from '@/components/Toast';
import { api, useMe, refreshMe } from '@/lib/client';
import { useT } from '@/lib/i18n';

export default function EditProfile() {
  const router = useRouter();
  const { user, loaded } = useMe();
  const t = useT();
  const fileRef = useRef(null);
  const [f, setF] = useState(null);
  const [crop, setCrop] = useState(null);
  const [busy, setBusy] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => { if (loaded && !user) router.replace('/auth?next=/settings/profile'); }, [loaded, user]);
  useEffect(() => {
    if (user && !f) setF({ display_name: user.display_name || '', bio: user.bio || '', links: (user.links || []).length ? user.links : [] });
  }, [user]);
  if (!user || !f) return <div className="spinner" />;

  function pick(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast('Choose a photo');
    setCrop(file);
  }

  async function upload(blob) {
    setCrop(null);
    const form = new FormData(); form.append('file', blob, 'avatar.jpg');
    setBusy('avatar');
    try { await api('/api/me/avatar', { method: 'POST', form }); await refreshMe(); toast('Photo updated'); }
    catch (e) { toast(e.message); }
    setBusy('');
  }

  const setLink = (i, k, v) => setF(s => ({ ...s, links: s.links.map((l, j) => (j === i ? { ...l, [k]: v } : l)) }));

  async function save(e) {
    e.preventDefault();
    setBusy('save'); setErr('');
    try {
      await api('/api/me', { method: 'PATCH', body: { display_name: f.display_name, bio: f.bio, links: f.links.filter(l => l.url.trim()) } });
      await refreshMe();
      toast(t('saved'));
    } catch (e2) { setErr(e2.message); }
    setBusy('');
  }

  return (
    <SubPage title={t('editProfile')}>
      <button className="avatar-edit" onClick={() => fileRef.current.click()} disabled={busy === 'avatar'}>
        <Avatar user={user} size={96} />
        <span className="cam"><IconCamera size={18} /></span>
      </button>
      <p className="center muted small" style={{ marginBottom: 18 }}>{busy === 'avatar' ? 'Uploading…' : t('changePhoto')}</p>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={pick} />

      <form className="set-form" onSubmit={save}>
        <label className="label">{t('name')}<input className="input" value={f.display_name} maxLength={40} onChange={e => setF({ ...f, display_name: e.target.value })} /></label>
        <Group>
          <Row icon={IconAt} label={t('username')} value={'@' + user.username} href="/settings/account/username" />
        </Group>
        <label className="label">{t('bio')}<textarea className="input" rows={3} maxLength={160} value={f.bio} onChange={e => setF({ ...f, bio: e.target.value })} placeholder="Tell people what you make" /></label>
        <p className="label">{t('links')}</p>
        {f.links.map((l, i) => (
          <div key={i} className="link-edit">
            <input className="input" placeholder="Label" value={l.label} maxLength={30} onChange={e => setLink(i, 'label', e.target.value)} />
            <input className="input" placeholder="instagram.com/you" value={l.url} inputMode="url" autoCapitalize="none" onChange={e => setLink(i, 'url', e.target.value)} />
            <button type="button" className="icon-btn" aria-label="Remove link" onClick={() => setF(s => ({ ...s, links: s.links.filter((_, j) => j !== i) }))}><IconX size={20} /></button>
          </div>
        ))}
        {f.links.length < 5 && (
          <button type="button" className="btn ghost" style={{ marginBottom: 16 }} onClick={() => setF(s => ({ ...s, links: [...s.links, { label: '', url: '' }] }))}>
            <IconPlus size={18} /> Add link
          </button>
        )}
        {err && <p className="error">{err}</p>}
        <button className="btn full" disabled={busy === 'save'}>{busy === 'save' ? 'Saving…' : t('save')}</button>
      </form>
      {crop && <AvatarCropper file={crop} onCancel={() => setCrop(null)} onDone={upload} />}
    </SubPage>
  );
}
