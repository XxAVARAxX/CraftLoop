'use client';
import { use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconChevronLeft } from '@tabler/icons-react';
import UserRow from '@/components/UserRow';
import { useFetch } from '@/lib/client';

export default function FollowList({ params }) {
  const { username, list } = use(params);
  const router = useRouter();
  const type = list === 'following' ? 'following' : 'followers';
  const { data } = useFetch(`/api/users/${username}/list?type=${type}`);
  return (
    <div className="page">
      <div className="page-head">
        <button onClick={() => router.back()} aria-label="Back"><IconChevronLeft size={28} /></button>
        <h1 className="small-title">@{username}</h1>
        <span style={{ width: 28 }} />
      </div>
      <div className="seg">
        <Link href={`/u/${username}/following`} replace className={type === 'following' ? 'on' : ''}>Following</Link>
        <Link href={`/u/${username}/followers`} replace className={type === 'followers' ? 'on' : ''}>Followers</Link>
      </div>
      {!data ? <div className="spinner" /> : data.length ? data.map(u => <UserRow key={u.username} user={u} />)
        : <p className="muted center pad">{type === 'following' ? 'Not following anyone yet.' : 'No followers yet.'}</p>}
    </div>
  );
}
