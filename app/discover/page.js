'use client';
import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { IconSearch, IconX, IconLayoutGrid } from '@tabler/icons-react';
import PostGrid from '@/components/PostGrid';
import UserRow from '@/components/UserRow';
import Sheet from '@/components/Sheet';
import CategoryPicker from '@/components/CategoryPicker';
import { api, fmt, useMe } from '@/lib/client';
import { categoryName } from '@/lib/categories';

const POPULAR = ['woodwork', 'mechanic', 'drawing', 'music', 'plumbing', 'electronics-repair', 'construction', 'pottery', 'sewing', 'painting', 'cooking', 'welding', 'jewelry', 'electrical', 'crochet', '3d-printing'];

export default function Discover() {
  const sp = useSearchParams();
  const router = useRouter();
  const { user } = useMe();
  const [text, setText] = useState(sp.get('q') || '');
  const [tag, setTag] = useState(sp.get('tag') || '');
  const [cat, setCat] = useState(sp.get('category') || '');
  const [all, setAll] = useState(false);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState(null);
  const query = text.trim();
  const chips = [...new Set([...(cat ? [cat] : []), ...(user?.categories || []), ...POPULAR])].slice(0, 18);

  useEffect(() => {
    const t = setTimeout(() => {
      setPosts(null);
      const url = cat ? `/api/posts?category=${cat}` : tag ? `/api/posts?tag=${encodeURIComponent(tag)}` : query ? `/api/posts?q=${encodeURIComponent(query)}` : '/api/posts?feed=trending';
      api(url).then(setPosts).catch(() => setPosts([]));
      if (cat) api(`/api/users/search?category=${cat}`).then(setUsers).catch(() => {});
      else if (query && !tag) api(`/api/users/search?q=${encodeURIComponent(query)}`).then(setUsers).catch(() => {});
      else setUsers([]);
      router.replace(cat ? `/discover?category=${cat}` : tag ? `/discover?tag=${tag}` : query ? `/discover?q=${encodeURIComponent(query)}` : '/discover', { scroll: false });
    }, 250);
    return () => clearTimeout(t);
  }, [query, tag, cat]);

  const from = cat ? `category=${cat}` : tag ? `tag=${tag}` : query ? `q=${query}` : 'feed=trending';
  const pickCat = c => { setCat(c === cat ? '' : c || ''); setTag(''); setText(''); };
  return (
    <div className="page">
      <div className="search-box">
        <IconSearch size={20} className="muted" />
        <input value={text} onChange={e => { setText(e.target.value); setTag(''); setCat(''); }} placeholder="Search crafts, tags and makers" aria-label="Search" />
        {(text || tag || cat) && <button onClick={() => { setText(''); setTag(''); setCat(''); }} aria-label="Clear"><IconX size={18} /></button>}
      </div>
      <div className="chips">
        <button className="chip" onClick={() => setAll(true)}><IconLayoutGrid size={14} /> All</button>
        {chips.map(c => <button key={c} className={`chip ${cat === c ? 'on' : ''}`} onClick={() => pickCat(c)}>{categoryName(c)}</button>)}
      </div>
      {users.length > 0 && (
        <section style={{ marginBottom: 16 }}>
          <h2 className="section-title">{cat ? `${categoryName(cat)} makers` : 'Makers'}</h2>
          {users.map(u => <UserRow key={u.username} user={u} sub={`@${u.username} · ${fmt(u.followers)} followers`} />)}
        </section>
      )}
      <h2 className="section-title">{cat ? categoryName(cat) : tag ? '#' + tag : query ? 'Crafts' : 'Trending'}</h2>
      <PostGrid posts={posts} from={from} empty={query || tag || cat ? 'Nothing here yet. Be the first to post.' : 'No crafts posted yet.'} />
      {all && (
        <Sheet title="All categories" onClose={() => setAll(false)} height="85dvh">
          <div className="list"><CategoryPicker multiple={false} value={cat} onChange={c => { pickCat(c); setAll(false); }} /></div>
        </Sheet>
      )}
    </div>
  );
}
