'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconArrowDownLeft, IconArrowUpRight, IconPlus, IconCreditCard } from '@tabler/icons-react';
import { SubPage, Group } from '@/components/SettingsUI';
import Avatar from '@/components/Avatar';
import Sheet from '@/components/Sheet';
import CoinIcon, { usd } from '@/components/CoinIcon';
import { api, useFetch, fmt, ago, refreshMe } from '@/lib/client';

export default function Wallet() {
  const [n, setN] = useState(0);
  const { data } = useFetch(`/api/me/wallet?n=${n}`);
  const [buy, setBuy] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const sid = q.get('session_id');
    if (q.get('add')) setBuy(true);
    if (!sid) return;
    history.replaceState(null, '', '/settings/wallet');
    setMsg('Confirming your payment…');
    (async () => {
      for (let i = 0; i < 6; i++) {
        try {
          const r = await api('/api/wallet/confirm', { method: 'POST', body: { session_id: sid } });
          if (r.paid) { setMsg(`${fmt(r.coins)} coins added`); refreshMe(); setN(x => x + 1); return; }
        } catch (e) { setMsg(e.message); return; }
        await new Promise(r => setTimeout(r, 2000));
      }
      setMsg('Payment is still processing. Your coins will appear soon.');
    })();
  }, []);

  return (
    <SubPage title="Wallet">
      {!data ? <div className="spinner" /> : <>
        <div className="wallet-hero"><CoinIcon size={30} stroke={2.4} /><b>{fmt(data.coins)}</b>coins · worth {usd(data.coins)}
          <button className="wallet-add" onClick={() => setBuy(true)}><IconPlus size={18} /> Add coins</button>
        </div>
        {msg && <p className="wallet-msg">{msg}</p>}
        <div className="wallet-stats">
          <div><b>{fmt(data.received)}</b><span className="muted small">Received ({usd(data.received)})</span></div>
          <div><b>{fmt(data.sent)}</b><span className="muted small">Sent ({usd(data.sent)})</span></div>
        </div>
        <Group title="History" note="10 coins = $1. Cashing out is coming soon.">
          {data.history.length ? data.history.map(h => h.dir === 'bought' ? (
            <div key={h.id} className="set-row">
              <span className="wallet-buyic"><IconCreditCard size={18} /></span>
              <span className="set-text"><span>Bought coins</span><small>{ago(h.created_at)} · {usd(h.amount)}</small></span>
              <span className="set-val" style={{ color: 'var(--brand)', fontWeight: 700 }}>+{fmt(h.amount)}</span>
            </div>
          ) : (
            <Link key={h.id} href={h.post_id ? `/p/${h.post_id}` : `/u/${h.username}`} className="set-row">
              <Avatar user={h} size={36} />
              <span className="set-text">
                <span>{h.dir === 'sent' ? `To @${h.username || 'deleted'}` : `From @${h.username || 'deleted'}`}</span>
                <small>{ago(h.created_at)}{h.dir === 'received' && !h.opened_at ? ' · not opened yet' : ''}</small>
              </span>
              <span className="set-val" style={{ color: h.dir === 'sent' ? 'var(--muted)' : 'var(--brand)', fontWeight: 700 }}>
                {h.dir === 'sent' ? <IconArrowUpRight size={14} /> : <IconArrowDownLeft size={14} />} {h.dir === 'sent' ? '−' : '+'}{fmt(h.amount)}
              </span>
            </Link>
          )) : <p className="muted center pad">No coins yet. Tap Add coins to get some.</p>}
        </Group>
        {buy && <BuySheet packs={data.packs} canBuy={data.canBuy} onClose={() => setBuy(false)} />}
      </>}
    </SubPage>
  );
}

function BuySheet({ packs, canBuy, onClose }) {
  const [pick, setPick] = useState(packs[1]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function go() {
    setBusy(true); setErr('');
    try { const r = await api('/api/wallet/checkout', { method: 'POST', body: { coins: pick } }); location.href = r.url; }
    catch (e) { setErr(e.message); setBusy(false); }
  }
  return (
    <Sheet title="Add coins" onClose={onClose} height="auto">
      <div className="gift-amounts">
        {packs.map(p => (
          <button type="button" key={p} className={pick === p ? 'on' : ''} onClick={() => setPick(p)}>
            <CoinIcon size={22} /><b>{fmt(p)}</b><small>{usd(p)}</small>
          </button>
        ))}
      </div>
      <p className="set-note" style={{ marginBottom: 12 }}>{canBuy ? 'Pay securely with card or Apple Pay through Stripe.' : 'Buying coins isn’t switched on yet.'}</p>
      {err && <p className="error">{err}</p>}
      <button className="btn full" disabled={busy || !canBuy} onClick={go}>{busy ? 'Opening checkout…' : `Pay ${usd(pick)}`}</button>
    </Sheet>
  );
}
