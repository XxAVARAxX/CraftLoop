'use client';
import Link from 'next/link';
import { IconArrowDownLeft, IconArrowUpRight } from '@tabler/icons-react';
import { SubPage, Group } from '@/components/SettingsUI';
import Avatar from '@/components/Avatar';
import { useFetch, fmt, ago } from '@/lib/client';

export default function Wallet() {
  const { data } = useFetch('/api/me/wallet');
  return (
    <SubPage title="Wallet">
      {!data ? <div className="spinner" /> : <>
        <div className="wallet-hero"><b>{fmt(data.coins)}</b>coins</div>
        <div className="wallet-stats">
          <div><b>{fmt(data.received)}</b><span className="muted small">Received in gifts</span></div>
          <div><b>{fmt(data.sent)}</b><span className="muted small">Sent as gifts</span></div>
        </div>
        <Group title="History" note="Every new account starts with 100 welcome coins. Buying more coins and cashing out are coming soon.">
          {data.history.length ? data.history.map(h => (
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
          )) : <p className="muted center pad">No gifts yet. Tap the gift button in the comments to send one.</p>}
        </Group>
      </>}
    </SubPage>
  );
}
