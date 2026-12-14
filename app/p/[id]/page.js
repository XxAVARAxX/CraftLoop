'use client';
import { use, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { IconChevronLeft } from '@tabler/icons-react';
import Feed from '@/components/Feed';
import { api } from '@/lib/client';

export default function PostPage({ params }) {
  const { id } = use(params);
  const sp = useSearchParams();
  const router = useRouter();
  const from = sp.get('from');
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    const url = from ? `/api/posts?${from}` : `/api/posts?id=${id}`;
    api(url).then(list => {
      if (!list.some(p => String(p.id) === id)) return api(`/api/posts?id=${id}`).then(setPosts);
      setPosts(list);
    }).catch(() => setPosts([]));
  }, [id, from]);

  return (
    <>
      <div className="top-tabs">
        <button className="back" onClick={() => history.length > 1 ? router.back() : router.push('/')} aria-label="Back"><IconChevronLeft size={28} /></button>
      </div>
      <Feed posts={posts} setPosts={setPosts} startId={id}
        empty={<div><h2>This post is gone</h2><Link className="btn" href="/">Go home</Link></div>} />
    </>
  );
}
