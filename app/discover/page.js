'use client';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { IconSearch, IconX } from '@tabler/icons-react';
import PostGrid from '@/components/PostGrid';
import UserRow from '@/components/UserRow';
import { api, fmt } from '@/lib/client';

const CATS = ['pottery', 'knitting', 'woodwork', 'painting', 'jewelry', 'sewing', 'paper', 'resin', 'embroidery', 'candles', 'crochet', 'drawing'];

export default function Discover() {
  const sp = useSearchParams();
  const router = useRouter();
  const [text, setText] = useState(sp.get('q') || '');
  const [tag, setTag] = useState(sp.get('tag') || '');
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState(null);
  const query = text.trim();

  useEffect(() => {
    const t = setTimeout(() => {
      setPosts(null);
      const url = tag ? `/api/posts?tag=${encodeURIComponent(tag)}` : query ? `/api/posts?q=${encodeURIComponent(query)}` : '/api/posts?feed=trending';
      api(url).then(setPosts).catch(() => setPosts([]));
      if (query && !tag) api(`/api/users/search?q=${encodeURIComponent(query)}`).then(setUsers).catch(() => {});
      else setUsers([]);
      router.replace(tag ? `/discover?tag=${tag}` : query ? `/discover?q=${encodeURIComponent(query)}` : '/discover', { scroll: false });
    }, 250);
    return () => clearTimeout(t);
  }, [query, tag]);

  const from = tag ? `tag=${tag}` : query ? `q=${query}` : 'feed=trending';
  return (
    <div className="page">
      <div className="search-box">
        <IconSearch size={20} className="muted" />
        <input value={text} onChange={e => { setText(e.target.value); setTag(''); }} placeholder="Search crafts, tags and makers" aria-label="Search" />
        {(text || tag) && <button onClick={() => { setText(''); setTag(''); }} aria-label="Clear"><IconX size={18} /></button>}
      </div>
      <div className="chips">
        {CATS.map(c => <button key={c} className={`chip ${tag === c ? 'on' : ''}`} onClick={() => { setTag(tag === c ? '' : c); setText(''); }}>#{c}</button>)}
      </div>
      {users.length > 0 && (
        <section style={{ marginBottom: 16 }}>
          <h2 className="section-title">Makers</h2>
          {users.map(u => <UserRow key={u.username} user={u} sub={`@${u.username} · ${fmt(u.followers)} followers`} />)}
        </section>
      )}
      <h2 className="section-title">{tag ? '#' + tag : query ? 'Crafts' : 'Trending'}</h2>
      <PostGrid posts={posts} from={from} empty={query || tag ? 'Nothing found. Try another word.' : 'No crafts posted yet.'} />
    </div>
  );
}
