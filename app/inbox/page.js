'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconEdit, IconHeart, IconMessageCircle, IconUserPlus, IconGift } from '@tabler/icons-react';
import Avatar from '@/components/Avatar';
import UserRow from '@/components/UserRow';
import Sheet from '@/components/Sheet';
import { api, useMe, useFetch, ago, loginUrl, refreshMe } from '@/lib/client';

const ICON = { like: IconHeart, comment: IconMessageCircle, follow: IconUserPlus, gift: IconGift };
const TEXT = { like: 'liked your post', comment: 'commented:', follow: 'started following you', gift: 'sent you a gift' };

export default function Inbox() {
  const router = useRouter();
  const { user, loaded } = useMe();
  const [tab, setTab] = useState('messages');
  const [compose, setCompose] = useState(false);
  const [q, setQ] = useState('');
  const [found, setFound] = useState([]);
  const chats = useFetch(user ? '/api/messages' : null);
  const activity = useFetch(user && tab === 'activity' ? '/api/activity' : null);

  useEffect(() => { if (loaded && !user) router.replace(loginUrl()); }, [loaded, user]);
  useEffect(() => { refreshMe(); }, []);
  useEffect(() => {
    if (!q.trim()) return setFound([]);
    const t = setTimeout(() => api(`/api/users/search?q=${encodeURIComponent(q)}`).then(setFound).catch(() => {}), 250);
    return () => clearTimeout(t);
  }, [q]);

  if (!user) return <div className="spinner" />;
  return (
    <div className="page">
      <div className="page-head">
        <h1>Inbox</h1>
        <button onClick={() => setCompose(true)} aria-label="New message" className="icon-btn"><IconEdit size={24} /></button>
      </div>
      <div className="seg">
        <button className={tab === 'messages' ? 'on' : ''} onClick={() => setTab('messages')}>Messages</button>
        <button className={tab === 'activity' ? 'on' : ''} onClick={() => setTab('activity')}>Activity</button>
      </div>

      {tab === 'messages' && (
        chats.loading && !chats.data ? <div className="spinner" /> :
        chats.data?.length ? chats.data.map(c => (
          <Link key={c.other} href={`/inbox/${c.username}`} className="row">
            <Avatar user={c} size={52} />
            <div className="row-text">
              <b>{c.display_name || c.username}</b>
              <span className={c.unread ? '' : 'muted'} style={{ fontWeight: c.unread ? 600 : 400 }}>
                {c.sender_id === user.id ? 'You: ' : ''}{c.body}
              </span>
            </div>
            <span className="muted small">{ago(c.created_at)}</span>
            {c.unread > 0 && <span className="dot" />}
          </Link>
        )) : (
          <div className="empty-box">
            <h2>No messages yet</h2>
            <p className="muted">Start a chat with another maker.</p>
            <button className="btn" onClick={() => setCompose(true)}>New message</button>
          </div>
        )
      )}

      {tab === 'activity' && (
        activity.loading && !activity.data ? <div className="spinner" /> :
        activity.data?.length ? activity.data.map((a, i) => {
          const Icon = ICON[a.type];
          return (
            <Link key={i} href={a.post_id ? `/p/${a.post_id}` : `/u/${a.username}`} className="row">
              <span style={{ position: 'relative' }}>
                <Avatar user={a} size={48} />
                <span className={`act-ic ${a.type}`}><Icon size={12} stroke={3} /></span>
              </span>
              <div className="row-text">
                <span><b>{a.username}</b> {TEXT[a.type]} {a.body && <span className="muted">{a.body}</span>}</span>
                <span className="muted small">{ago(a.created_at)}</span>
              </div>
            </Link>
          );
        }) : <div className="empty-box"><h2>No activity yet</h2><p className="muted">Likes, comments and new followers show up here.</p></div>
      )}

      {compose && (
        <Sheet title="New message" onClose={() => { setCompose(false); setQ(''); }}>
          <input className="input" autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search a username" />
          <div className="list">
            {found.filter(u => u.username !== user.username).map(u => <UserRow key={u.username} user={u} href={`/inbox/${u.username}`} />)}
            {q && !found.length && <p className="muted center">No one found.</p>}
          </div>
        </Sheet>
      )}
    </div>
  );
}
