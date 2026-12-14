'use client';
import { use, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconChevronLeft, IconSend } from '@tabler/icons-react';
import Avatar from '@/components/Avatar';
import { api, useMe, loginUrl, refreshMe } from '@/lib/client';

function time(d) { return new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
function day(d) { return new Date(d).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }); }

export default function Chat({ params }) {
  const { username } = use(params);
  const router = useRouter();
  const { user, loaded } = useMe();
  const [data, setData] = useState(null);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const end = useRef(null);
  const count = useRef(0);

  useEffect(() => { if (loaded && !user) router.replace(loginUrl()); }, [loaded, user]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = () => api(`/api/messages/${username}`).then(d => { if (alive) setData(d); }).catch(e => alive && setErr(e.message));
    load().then(refreshMe);
    const t = setInterval(() => document.visibilityState === 'visible' && load(), 3000);
    return () => { alive = false; clearInterval(t); };
  }, [user?.id, username]);

  useEffect(() => {
    const n = data?.messages.length || 0;
    if (n !== count.current) { end.current?.scrollIntoView({ behavior: count.current ? 'smooth' : 'auto' }); count.current = n; }
  }, [data]);

  async function send(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText('');
    const temp = { id: 'tmp' + Date.now(), body, created_at: new Date().toISOString(), mine: true };
    setData(d => ({ ...d, messages: [...d.messages, temp] }));
    try {
      const m = await api(`/api/messages/${username}`, { method: 'POST', body: { body } });
      setData(d => ({ ...d, messages: d.messages.map(x => x.id === temp.id ? m : x) }));
    } catch (e2) {
      setData(d => ({ ...d, messages: d.messages.filter(x => x.id !== temp.id) }));
      setText(body); setErr(e2.message);
    }
  }

  if (err && !data) return <div className="page"><p>{err}</p><Link className="btn" href="/inbox">Back to inbox</Link></div>;
  const other = data?.user;
  let lastDay = '';
  return (
    <div className="chat">
      <div className="chat-head">
        <button onClick={() => router.push('/inbox')} aria-label="Back"><IconChevronLeft size={28} /></button>
        {other && <Link href={`/u/${other.username}`} className="chat-who"><Avatar user={other} size={36} /><b>{other.display_name || other.username}</b></Link>}
      </div>
      <div className="chat-body">
        {!data && <div className="spinner" />}
        {data && !data.messages.length && (
          <div className="empty-box"><Avatar user={other} size={80} /><h2>{other.display_name || other.username}</h2><p className="muted">Say hi to start the chat.</p></div>
        )}
        {data?.messages.map(m => {
          const d = day(m.created_at);
          const show = d !== lastDay; lastDay = d;
          return (
            <div key={m.id}>
              {show && <p className="chat-day">{d}</p>}
              <div className={`bubble ${m.mine ? 'mine' : ''}`}>{m.body}<span>{time(m.created_at)}</span></div>
            </div>
          );
        })}
        <div ref={end} />
      </div>
      {err && data && <p className="error" style={{ margin: '0 12px 6px' }}>{err}</p>}
      <form className="chat-input" onSubmit={send}>
        <input className="input" value={text} onChange={e => { setText(e.target.value); setErr(''); }} placeholder="Message…" maxLength={2000} />
        <button className="icon-btn brand" aria-label="Send" disabled={!text.trim()}><IconSend size={20} /></button>
      </form>
    </div>
  );
}
