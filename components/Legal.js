'use client';
import { useRouter } from 'next/navigation';
import { IconChevronLeft } from '@tabler/icons-react';

export const UPDATED = '14 December 2026';

export default function Legal({ title, children }) {
  const router = useRouter();
  return (
    <div className="page legal">
      <div className="page-head">
        <button onClick={() => history.length > 1 ? router.back() : router.push('/')} aria-label="Back"><IconChevronLeft size={28} /></button>
        <h1 className="small-title">{title}</h1>
        <span style={{ width: 28 }} />
      </div>
      <p className="muted small">Last updated {UPDATED}</p>
      {children}
    </div>
  );
}
