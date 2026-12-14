'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconSettings, IconChevronLeft, IconGridDots, IconBookmark, IconHeart, IconShare3 } from '@tabler/icons-react';
import Avatar from './Avatar';
import PostGrid from './PostGrid';
import { toast } from './Toast';
import { api, useFetch, useMe, fmt, loginUrl } from '@/lib/client';

export default function ProfileView({ username, self }) {
  const router = useRouter();
  const { user } = useMe();
  const { data: p, setData, error } = useFetch(`/api/users/${username}`);
  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState(null);
  const isMe = p?.is_me;
  const src = tab === 'posts' ? `user=${username}` : tab === 'saved' ? 'saved=1' : 'liked=1';

  useEffect(() => {
    setPosts(null);
    api(`/api/posts?${src}`).then(setPosts).catch(() => setPosts([]));
  }, [src]);

  async function follow() {
    if (!user) return router.push(loginUrl());
    const on = !p.is_following;
    setData(d => ({ ...d, is_following: on, followers: d.followers + (on ? 1 : -1) }));
    api(`/api/users/${username}/follow`, { method: 'POST', body: { on } }).catch(() => {});
  }

  async function share() {
    const url = `${location.origin}/u/${username}`;
    try {
      if (navigator.share) await navigator.share({ title: `@${username} on CraftLoop`, url });
      else { await navigator.clipboard.writeText(url); toast('Profile link copied'); }
    } catch {}
  }

  if (error) return <div className="page"><div className="empty-box"><h2>This account doesn’t exist</h2><Link className="btn" href="/discover">Search makers</Link></div></div>;
  if (!p) return <div className="spinner" />;
  return (
    <div className="page">
      <div className="page-head">
        {self ? <span style={{ width: 28 }} /> : <button onClick={() => router.back()} aria-label="Back"><IconChevronLeft size={28} /></button>}
        <h1 className="small-title">{p.display_name || p.username}</h1>
        {isMe ? <Link href="/settings" aria-label="Settings" className="icon-btn"><IconSettings size={26} /></Link> : <span style={{ width: 28 }} />}
      </div>
      <div className="profile">
        <Avatar user={p} size={96} />
        <p className="handle">@{p.username}</p>
        <div className="stats">
          <Link href={`/u/${p.username}/following`}><b>{fmt(p.following)}</b><span>Following</span></Link>
          <Link href={`/u/${p.username}/followers`}><b>{fmt(p.followers)}</b><span>Followers</span></Link>
          <div><b>{fmt(p.likes)}</b><span>Likes</span></div>
        </div>
        <div className="profile-actions">
          {isMe ? (
            <>
              <Link className="btn ghost" href="/settings">Edit profile</Link>
              <button className="btn ghost" onClick={share} aria-label="Share profile"><IconShare3 size={20} /></button>
            </>
          ) : (
            <>
              <button className={`btn ${p.is_following ? 'ghost' : ''}`} onClick={follow}>
                {p.is_following ? 'Following' : p.follows_you ? 'Follow back' : 'Follow'}
              </button>
              <Link className="btn ghost" href={user ? `/inbox/${p.username}` : '/auth?next=' + encodeURIComponent(`/inbox/${p.username}`)}>Message</Link>
              <button className="btn ghost" onClick={share} aria-label="Share profile"><IconShare3 size={20} /></button>
            </>
          )}
        </div>
        {p.bio && <p className="bio">{p.bio}</p>}
      </div>
      <div className="ptabs">
        <button className={tab === 'posts' ? 'on' : ''} onClick={() => setTab('posts')} aria-label="Posts"><IconGridDots size={24} /></button>
        {isMe && <button className={tab === 'saved' ? 'on' : ''} onClick={() => setTab('saved')} aria-label="Saved"><IconBookmark size={24} /></button>}
        {isMe && <button className={tab === 'liked' ? 'on' : ''} onClick={() => setTab('liked')} aria-label="Liked"><IconHeart size={24} /></button>}
      </div>
      <PostGrid posts={posts} from={src}
        empty={tab === 'posts' ? (isMe ? 'Share your first craft with the + button.' : 'No posts yet.') : tab === 'saved' ? 'Posts you save show here.' : 'Posts you like show here.'} />
    </div>
  );
}
