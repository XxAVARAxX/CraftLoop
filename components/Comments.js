'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconTrash, IconSend, IconFlag, IconGift } from '@tabler/icons-react';
import GiftBox from './GiftBox';
import GiftSheet from './GiftSheet';
import ReportSheet from './ReportSheet';
import Sheet from './Sheet';
import Avatar from './Avatar';
import { api, useFetch, useMe, ago, fmt, loginUrl } from '@/lib/client';

export default function Comments({ post, onClose, onCount }) {
  const { user } = useMe();
  const router = useRouter();
  const { data, setData, loading } = useFetch(`/api/posts/${post.id}/comments`);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [report, setReport] = useState(null);
  const [gift, setGift] = useState(false);
  const list = data || [];

  async function send(e) {
    e.preventDefault();
    if (!user) return router.push(loginUrl());
    if (!text.trim() || busy) return;
    setBusy(true);
    try {
      const c = await api(`/api/posts/${post.id}/comments`, { method: 'POST', body: { body: text } });
      setData(d => [...(d || []), c]);
      onCount(list.length + 1);
      setText('');
    } catch (e) { const { toast } = await import('./Toast'); toast(e.message); }
    setBusy(false);
  }

  async function remove(c) {
    await api(`/api/posts/${post.id}/comments?c=${c.id}`, { method: 'DELETE' });
    setData(d => d.filter(x => x.id !== c.id));
    onCount(list.length - 1);
  }

  return (
    <Sheet title={`${fmt(list.length || post.comments)} ${(list.length || post.comments) === 1 ? "comment" : "comments"}`} onClose={onClose}>
      <div className="list">
        {loading && !data && <p className="muted center">Loading…</p>}
        {data && list.length === 0 && <p className="muted center">No comments yet. Start the conversation.</p>}
        {list.map(c => (
          <div key={c.id} className="comment">
            <Link href={`/u/${c.username}`}><Avatar user={c} size={34} /></Link>
            <div style={{ flex: 1 }}>
              <p className="muted small">{c.username} · {ago(c.created_at)}</p>
              {c.gift && <GiftBox gift={c.gift} from={c.username} />}
              {c.body && <p>{c.body}</p>}
            </div>
            {user && (user.id === c.user_id || user.id === post.user_id) &&
              <button aria-label="Delete comment" onClick={() => remove(c)} className="muted"><IconTrash size={18} /></button>}
            {user && user.id !== c.user_id &&
              <button aria-label="Report comment" onClick={() => setReport(c)} className="muted"><IconFlag size={18} /></button>}
          </div>
        ))}
      </div>
      <form className="composer" onSubmit={send}>
        {user?.id !== post.user_id && (
          <button type="button" className="icon-btn gift-btn" aria-label="Send a gift" onClick={() => (user ? setGift(true) : router.push(loginUrl()))}><IconGift size={22} /></button>
        )}
        <input className="input" value={text} onChange={e => setText(e.target.value)}
          placeholder={user ? 'Add a comment' : 'Log in to comment'} onFocus={() => !user && router.push(loginUrl())} />
        <button className="icon-btn brand" disabled={busy} aria-label="Send"><IconSend size={20} /></button>
      </form>
      {gift && <GiftSheet post={post} onClose={() => setGift(false)} onSent={c => { setGift(false); setData(d => [...(d || []), c]); onCount(list.length + 1); }} />}
      {report && <ReportSheet type="comment" id={report.id} onClose={() => setReport(null)} />}
    </Sheet>
  );
}
