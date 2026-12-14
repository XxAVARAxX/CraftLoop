'use client';
import { useState } from 'react';
import { IconChevronRight } from '@tabler/icons-react';
import Sheet from './Sheet';
import { toast } from './Toast';
import { api } from '@/lib/client';
import { REASONS } from '@/lib/reasons';

const NAMES = { post: 'post', comment: 'comment', user: 'account' };

export default function ReportSheet({ type, id, onClose }) {
  const [busy, setBusy] = useState(false);
  async function send(reason) {
    setBusy(true);
    try {
      await api('/api/reports', { method: 'POST', body: { type, id, reason } });
      toast('Thanks. We’ll review it.');
      onClose();
    } catch (e) { toast(e.message); setBusy(false); }
  }
  return (
    <Sheet title={`Report ${NAMES[type]}`} onClose={onClose} height="auto">
      <p className="muted small" style={{ marginBottom: 6 }}>Why are you reporting this? The person won’t know who reported it.</p>
      {REASONS.map(r => (
        <button key={r} className="menu-item" disabled={busy} onClick={() => send(r)} style={{ fontWeight: 500, justifyContent: 'space-between' }}>
          {r}<IconChevronRight size={18} className="muted" />
        </button>
      ))}
    </Sheet>
  );
}
