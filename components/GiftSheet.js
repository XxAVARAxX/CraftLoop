'use client';
import { useState } from 'react';
import Link from 'next/link';
import { IconGift } from '@tabler/icons-react';
import CoinIcon, { usd } from './CoinIcon';
import Sheet from './Sheet';
import { api, useMe, fmt, refreshMe } from '@/lib/client';

const AMOUNTS = [5, 10, 25, 50, 100, 250];

export default function GiftSheet({ post, onClose, onSent }) {
  const { user } = useMe();
  const [amount, setAmount] = useState(10);
  const [custom, setCustom] = useState('');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const coins = user?.coins ?? 0;
  const value = custom ? Math.floor(Number(custom)) : amount;

  async function send(e) {
    e.preventDefault();
    if (!(value >= 1)) return setErr('Choose how many coins to send');
    if (value > coins) return setErr('You don’t have enough coins');
    setBusy(true); setErr('');
    try {
      const c = await api(`/api/posts/${post.id}/gifts`, { method: 'POST', body: { amount: value, note } });
      await refreshMe();
      onSent(c);
    } catch (e2) { setErr(e2.message); setBusy(false); }
  }

  return (
    <Sheet title={`Send a gift to @${post.username}`} onClose={onClose} height="auto">
      <form onSubmit={send}>
        <p className="gift-balance"><CoinIcon size={18} /> Your coins: <b>{fmt(coins)}</b> <span className="muted">({usd(coins)})</span> <Link href="/settings/wallet?add=1">Add coins</Link></p>
        <div className="gift-amounts">
          {AMOUNTS.map(a => (
            <button type="button" key={a} className={!custom && amount === a ? 'on' : ''} onClick={() => { setAmount(a); setCustom(''); setErr(''); }} disabled={a > coins}>
              <IconGift size={22} /><b>{a}</b><small>{usd(a)}</small>
            </button>
          ))}
        </div>
        <input className="input" inputMode="numeric" placeholder="Other amount" value={custom} onChange={e => { setCustom(e.target.value.replace(/\D/g, '').slice(0, 6)); setErr(''); }} />
        <input className="input" maxLength={300} placeholder="Add a message (optional)" value={note} onChange={e => setNote(e.target.value)} />
        <p className="set-note" style={{ marginBottom: 12 }}>Everyone sees a gift box in the comments. Only you and @{post.username} can see how many coins are inside.</p>
        {err && <p className="error">{err}</p>}
        {coins === 0 && <p className="set-note" style={{ marginBottom: 12 }}>You don’t have coins yet. <Link href="/settings/wallet?add=1">Add coins</Link></p>}
        <button className="btn full" disabled={busy || coins === 0}>{busy ? 'Sending…' : <><CoinIcon size={18} /> Send {fmt(value || 0)} ({usd(value || 0)})</>}</button>
      </form>
    </Sheet>
  );
}
