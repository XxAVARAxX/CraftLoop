'use client';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { IconX } from '@tabler/icons-react';
import Link from 'next/link';
import { api, refreshMe } from '@/lib/client';

export default function Auth() {
  const router = useRouter();
  const sp = useSearchParams();
  const next = sp.get('next')?.startsWith('/') ? sp.get('next') : '/';
  const [mode, setMode] = useState('signup');
  const [f, setF] = useState({ email: '', username: '', password: '', login: '', agree: false });
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = k => e => { setF({ ...f, [k]: k === 'username' ? e.target.value.toLowerCase() : e.target.value }); setErr(null); };

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setErr(null);
    try {
      if (mode === 'signup') await api('/api/auth/signup', { method: 'POST', body: { email: f.email, username: f.username, password: f.password, agree: f.agree } });
      else await api('/api/auth/login', { method: 'POST', body: { login: f.login, password: f.password } });
      await refreshMe();
      router.replace(mode === 'signup' ? '/welcome?next=' + encodeURIComponent(next) : next);
    } catch (e2) { setErr({ text: e2.message, field: e2.data?.field }); setBusy(false); }
  }

  return (
    <div className="auth">
      <button className="auth-close" onClick={() => router.push('/')} aria-label="Close"><IconX size={26} /></button>
      <div className="logo"><span>Meko</span></div>
      <h1>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
      <p className="muted">{mode === 'signup' ? 'Share what you make and follow other makers.' : 'Log in to like, comment, post and chat.'}</p>
      <form onSubmit={submit}>
        {mode === 'signup' ? (
          <>
            <input className={`input ${err?.field === 'email' ? 'bad' : ''}`} type="email" autoComplete="email" placeholder="Email" value={f.email} onChange={set('email')} required />
            <input className={`input ${err?.field === 'username' ? 'bad' : ''}`} autoCapitalize="none" autoComplete="username" placeholder="Username" value={f.username} onChange={set('username')} required />
          </>
        ) : (
          <input className="input" autoCapitalize="none" autoComplete="username" placeholder="Email or username" value={f.login} onChange={set('login')} required />
        )}
        <input className={`input ${err?.field === 'password' ? 'bad' : ''}`} type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          placeholder={mode === 'signup' ? 'Password (8+ characters)' : 'Password'} value={f.password} onChange={set('password')} required />
        {mode === 'signup' && (
          <label className="check">
            <input type="checkbox" checked={f.agree} onChange={e => { setF({ ...f, agree: e.target.checked }); setErr(null); }} required />
            <span>I’m 16 or older and agree to the <Link href="/terms">Terms of Use</Link> and <Link href="/guidelines">Community Guidelines</Link>. See how we handle data in the <Link href="/privacy">Privacy Policy</Link>.</span>
          </label>
        )}
        {err && <p className="error">{err.text}</p>}
        <button className="btn full" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Sign up' : 'Log in'}</button>
      </form>
      <p className="switch">
        {mode === 'signup' ? 'Already have an account? ' : 'New to Meko? '}
        <button onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setErr(null); }}>{mode === 'signup' ? 'Log in' : 'Sign up'}</button>
      </p>
    </div>
  );
}
