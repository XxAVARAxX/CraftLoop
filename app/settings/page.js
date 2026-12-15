'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconChevronLeft, IconCamera, IconDeviceMobile, IconMoon, IconSun, IconLogout, IconMail, IconPhone, IconBrandInstagram, IconWorld, IconBan, IconFileText, IconLock, IconUsers, IconShieldCheck, IconChevronRight } from '@tabler/icons-react';
import Link from 'next/link';
import Avatar from '@/components/Avatar';
import AvatarCropper from '@/components/AvatarCropper';
import Sheet from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { api, useMe, refreshMe, applyTheme } from '@/lib/client';

export default function Settings() {
  const router = useRouter();
  const { user, loaded } = useMe();
  const fileRef = useRef(null);
  const [f, setF] = useState(null);
  const [msg, setMsg] = useState({});
  const [busy, setBusy] = useState('');
  const [pw, setPw] = useState({ current: '', next: '' });
  const [del, setDel] = useState(null);
  const [cropFile, setCropFile] = useState(null);

  useEffect(() => { if (loaded && !user) router.replace('/auth?next=/settings'); }, [loaded, user]);
  useEffect(() => { if (user && !f) setF({ display_name: user.display_name || '', username: user.username, bio: user.bio || '' }); }, [user]);

  if (!user || !f) return <div className="spinner" />;

  async function saveProfile(e) {
    e.preventDefault();
    setBusy('profile'); setMsg({});
    try { await api('/api/me', { method: 'PATCH', body: f }); await refreshMe(); toast('Profile saved'); }
    catch (err) { setMsg({ profile: err.message }); }
    setBusy('');
  }

  function avatar(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast('Choose a photo');
    setCropFile(file);
  }

  async function uploadAvatar(blob) {
    setCropFile(null);
    const form = new FormData(); form.append('file', blob, 'avatar.jpg');
    setBusy('avatar');
    try { await api('/api/me/avatar', { method: 'POST', form }); await refreshMe(); toast('Photo updated'); }
    catch (err) { toast(err.message); }
    setBusy('');
  }

  async function theme(t) {
    applyTheme(t);
    await api('/api/me', { method: 'PATCH', body: { theme: t } }).catch(() => {});
    refreshMe();
  }

  async function changePw(e) {
    e.preventDefault();
    setBusy('pw'); setMsg({});
    try { await api('/api/me/password', { method: 'POST', body: pw }); setPw({ current: '', next: '' }); toast('Password changed'); }
    catch (err) { setMsg({ pw: err.message }); }
    setBusy('');
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    location.href = '/';
  }

  async function deleteAccount(e) {
    e.preventDefault();
    setBusy('del');
    try { await api('/api/me', { method: 'DELETE', body: { password: del } }); location.href = '/'; }
    catch (err) { setMsg({ del: err.message }); setBusy(''); }
  }

  const themes = [['system', 'System', IconDeviceMobile], ['dark', 'Dark', IconMoon], ['light', 'Light', IconSun]];
  return (
    <div className="page">
      <div className="page-head">
        <button onClick={() => router.back()} aria-label="Back"><IconChevronLeft size={28} /></button>
        <h1 className="small-title">Settings</h1>
        <span style={{ width: 28 }} />
      </div>

      <section className="card">
        <h2 className="section-title">Profile</h2>
        <button className="avatar-edit" onClick={() => fileRef.current.click()} disabled={busy === 'avatar'}>
          <Avatar user={user} size={88} />
          <span className="cam"><IconCamera size={18} /></span>
        </button>
        <p className="center muted small" style={{ marginBottom: 12 }}>{busy === 'avatar' ? 'Uploading…' : 'Change photo'}</p>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={avatar} />
        <form onSubmit={saveProfile}>
          <label className="label">Name<input className="input" value={f.display_name} maxLength={40} onChange={e => setF({ ...f, display_name: e.target.value })} /></label>
          <label className="label">Username<input className="input" value={f.username} autoCapitalize="none" onChange={e => setF({ ...f, username: e.target.value.toLowerCase() })} /></label>
          <label className="label">Bio<textarea className="input" rows={3} maxLength={160} value={f.bio} onChange={e => setF({ ...f, bio: e.target.value })} placeholder="Tell people what you make" /></label>
          {msg.profile && <p className="error">{msg.profile}</p>}
          <button className="btn full" disabled={busy === 'profile'}>{busy === 'profile' ? 'Saving…' : 'Save profile'}</button>
        </form>
      </section>

      <section className="card">
        <h2 className="section-title">Appearance</h2>
        <div className="theme-pick">
          {themes.map(([v, l, I]) => (
            <button key={v} className={(user.theme || 'system') === v ? 'on' : ''} onClick={() => theme(v)}><I size={22} />{l}</button>
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">Account</h2>
        <p className="muted small" style={{ marginBottom: 12 }}>Email: {user.email || '—'}</p>
        <form onSubmit={changePw}>
          <input className="input" type="password" autoComplete="current-password" placeholder="Current password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} />
          <input className="input" type="password" autoComplete="new-password" placeholder="New password (8+ characters)" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} />
          {msg.pw && <p className="error">{msg.pw}</p>}
          <button className="btn ghost full" disabled={busy === 'pw' || !pw.current || !pw.next}>Change password</button>
        </form>
      </section>

      <section className="card">
        <h2 className="section-title">Privacy and safety</h2>
        <Link className="link-row" href="/settings/blocked"><IconBan size={22} /><span>Blocked accounts</span><IconChevronRight size={18} /></Link>
        <Link className="link-row" href="/guidelines"><IconUsers size={22} /><span>Community Guidelines</span><IconChevronRight size={18} /></Link>
        <Link className="link-row" href="/terms"><IconFileText size={22} /><span>Terms of Use</span><IconChevronRight size={18} /></Link>
        <Link className="link-row" href="/privacy"><IconLock size={22} /><span>Privacy Policy</span><IconChevronRight size={18} /></Link>
        {user.is_admin && <Link className="link-row" href="/admin"><IconShieldCheck size={22} /><span>Moderation (admin)</span><IconChevronRight size={18} /></Link>}
      </section>

      <section className="card">
        <h2 className="section-title">Contact us</h2>
        <a className="contact-row" href="mailto:ryadh.benamor@gmail.com"><IconMail size={22} /><div><b>Email</b><span className="muted small">ryadh.benamor@gmail.com</span></div></a>
        <a className="contact-row" href="tel:+4917624609121"><IconPhone size={22} /><div><b>Phone</b><span className="muted small">+49 176 24609121</span></div></a>
        {[[IconBrandInstagram, 'Instagram'], [IconWorld, 'Website']].map(([I, l]) => (
          <div key={l} className="contact-row"><I size={22} /><div><b>{l}</b><span className="muted small">Coming soon</span></div></div>
        ))}
      </section>

      <button className="menu-item" onClick={logout}><IconLogout size={22} /> Log out</button>
      <button className="menu-item danger" onClick={() => setDel('')}>Delete account</button>
      <p className="muted small center pad">CraftLoop</p>

      {cropFile && <AvatarCropper file={cropFile} onCancel={() => setCropFile(null)} onDone={uploadAvatar} />}

      {del !== null && (
        <Sheet title="Delete account" onClose={() => { setDel(null); setMsg({}); }} height="auto">
          <form onSubmit={deleteAccount}>
            <p style={{ marginBottom: 12 }}>This deletes your account, posts, comments and messages. It can’t be undone.</p>
            <input className="input" type="password" placeholder="Enter your password" value={del} onChange={e => setDel(e.target.value)} />
            {msg.del && <p className="error">{msg.del}</p>}
            <button className="btn danger full" disabled={!del || busy === 'del'}>Delete my account</button>
          </form>
        </Sheet>
      )}
    </div>
  );
}
