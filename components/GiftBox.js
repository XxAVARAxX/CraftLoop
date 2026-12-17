'use client';
import { useState } from 'react';
import { IconGift } from '@tabler/icons-react';
import { api, fmt, refreshMe } from '@/lib/client';
import { usd } from './CoinIcon';

// The gift box shown in comments. Everyone sees that a gift was sent; only the
// sender and the receiver can see what's inside, and the receiver opens it.
export default function GiftBox({ gift, from }) {
  const [g, setG] = useState(gift);
  const [opening, setOpening] = useState(false);

  async function open() {
    if (!g.forMe || g.opened || opening) return;
    setOpening(true);
    try {
      const r = await api(`/api/gifts/${g.id}/open`, { method: 'POST' });
      setTimeout(() => { setG({ ...g, opened: true, amount: r.amount }); setOpening(false); refreshMe(); }, 700);
    } catch { setOpening(false); }
  }

  let line;
  if (g.mine) line = `You sent ${fmt(g.amount)} coins (${usd(g.amount)})`;
  else if (g.forMe) line = g.opened ? `+${fmt(g.amount)} coins for you (${usd(g.amount)})` : 'A gift for you. Tap to open';
  else line = `A gift for @${g.to}`;

  return (
    <button type="button" className={`giftbox ${g.forMe && !g.opened ? 'closed' : ''} ${opening ? 'opening' : ''}`} onClick={open} disabled={!g.forMe || g.opened}>
      <span className="giftbox-ic"><IconGift size={26} /></span>
      <span className="giftbox-text">
        <b>{from} sent a gift</b>
        <small>{line}</small>
      </span>
    </button>
  );
}
