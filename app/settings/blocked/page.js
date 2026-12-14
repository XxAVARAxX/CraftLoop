'use client';
import { useRouter } from 'next/navigation';
import { IconChevronLeft } from '@tabler/icons-react';
import UserRow from '@/components/UserRow';
import { toast } from '@/components/Toast';
import { api, useFetch } from '@/lib/client';

export default function Blocked() {
  const router = useRouter();
  const { data, setData } = useFetch('/api/me/blocked');
  async function unblock(u) {
    await api(`/api/users/${u.username}/block`, { method: 'POST', body: { on: false } });
    setData(d => d.filter(x => x.username !== u.username));
    toast(`@${u.username} unblocked`);
  }
  return (
    <div className="page">
      <div className="page-head">
        <button onClick={() => router.back()} aria-label="Back"><IconChevronLeft size={28} /></button>
        <h1 className="small-title">Blocked accounts</h1>
        <span style={{ width: 28 }} />
      </div>
      {!data ? <div className="spinner" /> : data.length ? data.map(u => (
        <UserRow key={u.username} user={u} right={<button className="btn ghost" onClick={e => { e.preventDefault(); unblock(u); }}>Unblock</button>} />
      )) : <p className="muted center pad">You haven’t blocked anyone.</p>}
    </div>
  );
}
