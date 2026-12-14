'use client';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconChevronLeft } from '@tabler/icons-react';
import { toast } from '@/components/Toast';
import { api, useFetch, mediaUrl, ago } from '@/lib/client';

export default function Admin() {
  const router = useRouter();
  const { data, setData, error } = useFetch('/api/admin');
  async function act(r, action) {
    await api('/api/admin', { method: 'POST', body: { action, type: r.target_type, id: r.target_id, owner: r.owner } });
    setData(d => d.filter(x => !(x.target_type === r.target_type && x.target_id === r.target_id)));
    toast(action === 'remove' ? 'Removed' : action === 'ban' ? `@${r.owner} suspended` : action === 'restore' ? 'Restored' : 'Dismissed');
  }
  return (
    <div className="page">
      <div className="page-head">
        <button onClick={() => router.back()} aria-label="Back"><IconChevronLeft size={28} /></button>
        <h1 className="small-title">Moderation</h1>
        <span style={{ width: 28 }} />
      </div>
      {error && <p className="muted center pad">Only admins can see this page.</p>}
      {!data && !error && <div className="spinner" />}
      {data && !data.length && <p className="muted center pad">No open reports. All clear.</p>}
      {data?.map(r => (
        <div key={r.target_type + r.target_id} className="card">
          <p className="small muted">{r.target_type} · {r.reports} report{r.reports > 1 ? 's' : ''} · {ago(r.last)}{r.hidden ? ' · hidden' : ''}</p>
          <p style={{ margin: '4px 0 8px' }}><b>{r.reasons.join(', ')}</b></p>
          {r.owner && <p className="small">By <Link href={`/u/${r.owner}`} style={{ color: 'var(--brand)' }}>@{r.owner}</Link></p>}
          {r.target_type === 'post' && r.media_key && (
            <div className="mod-media">
              {r.media_type === 'video' ? <video src={mediaUrl(r.media_key)} controls playsInline preload="metadata" /> : <img src={mediaUrl(r.media_key)} alt="" />}
            </div>
          )}
          {r.caption && <p className="small">{r.caption}</p>}
          {r.comment && <p className="small">“{r.comment}”</p>}
          {((r.target_type === 'post' && !r.media_key) || (r.target_type === 'comment' && !r.comment)) && <p className="small muted">Already deleted.</p>}
          <div className="mod-actions">
            {r.target_type !== 'user' && <button className="btn danger" onClick={() => act(r, 'remove')}>Remove</button>}
            {r.owner && <button className="btn ghost" onClick={() => act(r, 'ban')}>Suspend user</button>}
            {r.hidden && <button className="btn ghost" onClick={() => act(r, 'restore')}>Restore</button>}
            <button className="btn ghost" onClick={() => act(r, 'dismiss')}>Dismiss</button>
          </div>
        </div>
      ))}
    </div>
  );
}
