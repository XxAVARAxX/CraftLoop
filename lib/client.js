'use client';
import { useEffect, useState, useCallback } from 'react';

export async function api(url, { method = 'GET', body, form } = {}) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: form || (body ? JSON.stringify(body) : undefined),
  });
  let data = null;
  try { data = await res.json(); } catch {}
  if (!res.ok) throw Object.assign(new Error(data?.error || 'Something went wrong'), { status: res.status, data });
  return data;
}

let meState = { loaded: false, user: null, unread: 0 };
const subs = new Set();
let inflight = null;

export function refreshMe() {
  inflight ||= api('/api/auth/me').then(d => {
    meState = { loaded: true, user: d.user, unread: d.unread };
    if (d.user?.theme) applyTheme(d.user.theme);
  }).catch(() => { meState = { ...meState, loaded: true }; })
    .finally(() => { inflight = null; subs.forEach(f => f(meState)); });
  return inflight;
}

export function useMe() {
  const [s, set] = useState(meState);
  useEffect(() => {
    subs.add(set);
    if (!meState.loaded) refreshMe(); else set(meState);
    return () => subs.delete(set);
  }, []);
  return s;
}

export function applyTheme(t) {
  try { localStorage.setItem('theme', t); } catch {}
  if (t === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
}

export function mediaUrl(key) {
  return key ? '/api/media/' + key.split('/').map(encodeURIComponent).join('/') : null;
}

export function fmt(n) {
  n = Number(n) || 0;
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.0', '') + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace('.0', '') + 'K';
  return String(n);
}

export function ago(d) {
  const s = (Date.now() - new Date(d)) / 1000;
  if (s < 60) return 'now';
  if (s < 3600) return Math.floor(s / 60) + 'm';
  if (s < 86400) return Math.floor(s / 3600) + 'h';
  if (s < 604800) return Math.floor(s / 86400) + 'd';
  return new Date(d).toLocaleDateString();
}

export function useFetch(url) {
  const [state, setState] = useState({ data: null, error: null, loading: !!url });
  const load = useCallback(async () => {
    if (!url) return;
    setState(s => ({ ...s, loading: true }));
    try { setState({ data: await api(url), error: null, loading: false }); }
    catch (error) { setState({ data: null, error, loading: false }); }
  }, [url]);
  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load, setData: d => setState(s => ({ ...s, data: typeof d === 'function' ? d(s.data) : d })) };
}

export function loginUrl() {
  return '/auth?next=' + encodeURIComponent(location.pathname + location.search);
}
