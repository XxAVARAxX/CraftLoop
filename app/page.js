'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconSearch } from '@tabler/icons-react';
import Feed from '@/components/Feed';
import { api, useMe } from '@/lib/client';
import { useT } from '@/lib/i18n';

export default function Home() {
  const { user, loaded } = useMe();
  const t = useT();
  const [tab, setTab] = useState('foryou');
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    if (tab === 'following' && !loaded) return;
    setPosts(null);
    api(`/api/posts?feed=${tab}`).then(setPosts).catch(() => setPosts([]));
  }, [tab, loaded, user?.id]);

  const empty = tab === 'following'
    ? (user
      ? <div><h2>No posts here yet</h2><p>Follow makers to see their crafts here.</p><Link className="btn" href="/discover">Find makers</Link></div>
      : <div><h2>See crafts from makers you follow</h2><p>Log in to follow people.</p><Link className="btn" href="/auth?next=/">Log in</Link></div>)
    : <div><h2>No crafts yet</h2><p>Be the first to share something you made.</p><Link className="btn" href={user ? '/upload' : '/auth?next=/upload'}>Post a craft</Link></div>;

  return (
    <>
      <div className="top-tabs">
        <button className={tab === 'following' ? 'active' : ''} onClick={() => setTab('following')}>{t('following')}</button>
        <button className={tab === 'foryou' ? 'active' : ''} onClick={() => setTab('foryou')}>{t('forYou')}</button>
        <Link href="/discover" className="search" aria-label="Search"><IconSearch size={24} /></Link>
      </div>
      <Feed key={tab} posts={posts} setPosts={setPosts} empty={empty} />
    </>
  );
}
