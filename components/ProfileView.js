'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconSettings, IconChevronLeft, IconGridDots, IconBookmark, IconHeart, IconShare3, IconDots, IconFlag, IconBan } from '@tabler/icons-react';
import Sheet from './Sheet';
import ReportSheet from './ReportSheet';
import Avatar from './Avatar';
import PostGrid from './PostGrid';
import { toast } from './Toast';
import { api, useFetch, useMe, fmt, loginUrl } from '@/lib/client';
import { useT } from '@/lib/i18n';
import { categoryName } from '@/lib/categories';
import { IconBrandInstagram, IconBrandTiktok, IconBrandYoutube, IconBrandFacebook, IconBrandX, IconBrandPinterest, IconBrandEtsy, IconLink } from '@tabler/icons-react';

export default function ProfileView({ username, self }) {
  const router = useRouter();
  const { user } = useMe();
  const t = useT();
  const { data: p, setData, error } = useFetch(`/api/users/${username}`);
  const [tab, setTab] = useState('posts');
  const [posts, setPosts] = useState(null);
  const [menu, setMenu] = useState(false);
  const [report, setReport] = useState(false);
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

  async function setBlock(on) {
    if (!user) return router.push(loginUrl());
    await api(`/api/users/${username}/block`, { method: 'POST', body: { on } });
    setMenu(false);
    toast(on ? `@${username} blocked` : `@${username} unblocked`);
    setData(d => ({ ...d, blocked_by_me: on, is_following: false }));
    setPosts(on ? [] : null);
    if (!on) api(`/api/posts?${src}`).then(setPosts).catch(() => setPosts([]));
  }

  async function share() {
    const url = `${location.origin}/u/${username}`;
    try {
      if (navigator.share) await navigator.share({ title: `@${username} on Meko`, url });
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
        {isMe ? <Link href="/settings" aria-label="Settings" className="icon-btn"><IconSettings size={26} /></Link>
          : <button className="icon-btn" aria-label="More options" onClick={() => user ? setMenu(true) : router.push(loginUrl())}><IconDots size={26} /></button>}
      </div>
      {menu && (
        <Sheet title={`@${p.username}`} onClose={() => setMenu(false)} height="auto">
          <button className="menu-item danger" onClick={() => { setMenu(false); setReport(true); }}><IconFlag size={22} /> Report account</button>
          <button className="menu-item" onClick={() => setBlock(!p.blocked_by_me)}><IconBan size={22} /> {p.blocked_by_me ? 'Unblock' : 'Block'} @{p.username}</button>
        </Sheet>
      )}
      {report && <ReportSheet type="user" id={p.id} onClose={() => setReport(false)} />}
      {(p.blocked_by_me || p.blocked_me) && !isMe ? (
        <div className="empty-box">
          <h2>{p.blocked_by_me ? `You blocked @${p.username}` : 'This account isn’t available'}</h2>
          {p.blocked_by_me && <><p className="muted">You won’t see their posts, comments or messages.</p><button className="btn ghost" onClick={() => setBlock(false)}>Unblock</button></>}
        </div>
      ) : <>
      <div className="profile">
        <Avatar user={p} size={96} />
        <p className="handle">@{p.username}</p>
        <div className="stats">
          <Link href={`/u/${p.username}/following`}><b>{fmt(p.following)}</b><span>{t('following')}</span></Link>
          <Link href={`/u/${p.username}/followers`}><b>{fmt(p.followers)}</b><span>{t('followers')}</span></Link>
          <div><b>{fmt(p.likes)}</b><span>{t('likes')}</span></div>
        </div>
        <div className="profile-actions">
          {isMe ? (
            <>
              <Link className="btn ghost" href="/settings/profile">{t('editProfile')}</Link>
              <button className="btn ghost" onClick={share} aria-label="Share profile"><IconShare3 size={20} /></button>
            </>
          ) : (
            <>
              <button className={`btn ${p.is_following ? 'ghost' : ''}`} onClick={follow}>
                {p.is_following ? t('following') : p.follows_you ? 'Follow back' : t('follow')}
              </button>
              <Link className="btn ghost" href={user ? `/inbox/${p.username}` : '/auth?next=' + encodeURIComponent(`/inbox/${p.username}`)}>{t('message')}</Link>
              <button className="btn ghost" onClick={share} aria-label="Share profile"><IconShare3 size={20} /></button>
            </>
          )}
        </div>
        {p.categories?.length > 0 && (
          <div className="profile-cats">{p.categories.map(c => <Link key={c} href={`/discover?category=${c}`}>{categoryName(c)}</Link>)}</div>
        )}
        {p.bio && <p className="bio">{p.bio}</p>}
        {p.links?.length > 0 && (
          <div className="profile-links">
            {p.links.map((l, i) => {
              const host = (() => { try { return new URL(l.url).hostname.replace(/^www\./, ''); } catch { return ''; } })();
              const I = /instagram/.test(host) ? IconBrandInstagram : /tiktok/.test(host) ? IconBrandTiktok : /youtu/.test(host) ? IconBrandYoutube
                : /facebook/.test(host) ? IconBrandFacebook : /(^|\.)x\.com|twitter/.test(host) ? IconBrandX : /pinterest/.test(host) ? IconBrandPinterest : /etsy/.test(host) ? IconBrandEtsy : IconLink;
              return <a key={i} href={l.url} target="_blank" rel="noopener noreferrer nofollow"><I size={16} /><span>{l.label || host}</span></a>;
            })}
          </div>
        )}
      </div>
      <div className="ptabs">
        <button className={tab === 'posts' ? 'on' : ''} onClick={() => setTab('posts')} aria-label="Posts"><IconGridDots size={24} /></button>
        {isMe && <button className={tab === 'saved' ? 'on' : ''} onClick={() => setTab('saved')} aria-label="Saved"><IconBookmark size={24} /></button>}
        {isMe && <button className={tab === 'liked' ? 'on' : ''} onClick={() => setTab('liked')} aria-label="Liked"><IconHeart size={24} /></button>}
      </div>
      <PostGrid posts={posts} from={src}
        empty={tab === 'posts' ? (isMe ? 'Share your first craft with the + button.' : 'No posts yet.') : tab === 'saved' ? 'Posts you save show here.' : 'Posts you like show here.'} />
      </>}
    </div>
  );
}
