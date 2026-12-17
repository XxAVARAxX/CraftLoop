'use client';
import { useEffect, useState } from 'react';
import { IconHeart, IconMessageCircle } from '@tabler/icons-react';
import { SubPage } from '@/components/SettingsUI';
import Sheet from '@/components/Sheet';
import { toast } from '@/components/Toast';
import { api, useMe, mediaUrl, fmt, ago } from '@/lib/client';
import { filterCss } from '@/lib/edit';
import { useT } from '@/lib/i18n';

export default function ManagePosts() {
  const { user } = useMe();
  const t = useT();
  const [posts, setPosts] = useState(null);
  const [sel, setSel] = useState([]);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (user) api(`/api/posts?user=${user.username}`).then(setPosts).catch(() => setPosts([])); }, [user?.username]);
  if (!user) return <div className="spinner" />;

  const toggle = id => setSel(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  async function remove() {
    setBusy(true);
    for (const id of sel) await api(`/api/posts/${id}`, { method: 'DELETE' }).catch(() => {});
    setPosts(p => p.filter(x => !sel.includes(x.id)));
    toast(sel.length === 1 ? 'Post deleted' : `${sel.length} posts deleted`);
    setSel([]); setConfirm(false); setBusy(false);
  }

  return (
    <SubPage title={t('managePosts')}
      right={posts?.length ? <button className="icon-btn" style={{ width: 'auto', padding: '0 8px', fontWeight: 700, color: 'var(--brand)' }} onClick={() => setSel(sel.length === posts.length ? [] : posts.map(p => p.id))}>{sel.length === posts.length ? 'None' : 'All'}</button> : null}>
      {!posts ? <div className="spinner" /> : !posts.length ? <p className="muted center pad">You haven’t posted anything yet.</p> : posts.map(p => (
        <label key={p.id} className="mp-row">
          <input type="checkbox" checked={sel.includes(p.id)} onChange={() => toggle(p.id)} />
          <span className="tile" style={{ aspectRatio: '3/4', overflow: 'hidden', background: 'var(--surface2)' }}>
            {p.thumb_key || p.media_type !== 'video'
              ? <img src={mediaUrl(p.thumb_key || p.media_key)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: filterCss(p.edit?.filter) }} />
              : <video src={mediaUrl(p.media_key) + '#t=0.1'} muted playsInline preload="metadata" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
          </span>
          <span className="row-text">
            <b>{p.caption || (p.media_type === 'video' ? 'Video' : 'Photo')}</b>
            <small><IconHeart size={13} /> {fmt(p.likes)} · <IconMessageCircle size={13} /> {fmt(p.comments)} · {ago(p.created_at)}</small>
          </span>
        </label>
      ))}
      {sel.length > 0 && (
        <div style={{ position: 'sticky', bottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)', marginTop: 16 }}>
          <button className="btn danger full" onClick={() => setConfirm(true)}>Delete {sel.length} {sel.length === 1 ? 'post' : 'posts'}</button>
        </div>
      )}
      {confirm && (
        <Sheet title="Delete posts" onClose={() => setConfirm(false)} height="auto">
          <p style={{ marginBottom: 14 }}>Delete {sel.length} {sel.length === 1 ? 'post' : 'posts'}? This can’t be undone.</p>
          <button className="btn danger full" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Delete'}</button>
        </Sheet>
      )}
    </SubPage>
  );
}
