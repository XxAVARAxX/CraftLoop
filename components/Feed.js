'use client';
import { useEffect, useRef, useState } from 'react';
import { IconHeart, IconMessageCircle, IconBookmark, IconShare3, IconPlus, IconSearch, IconScissors } from '@tabler/icons-react';

function fmt(n) { return n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'K' : String(n); }

function Slide({ post, onComments }) {
  const ref = useRef(null);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hearts, setHearts] = useState([]);
  const likes = post.likes + (liked ? 1 : 0);

  useEffect(() => {
    const el = ref.current;
    const video = el?.querySelector('video');
    if (!video) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause()), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function toggleLike(value = !liked) {
    setLiked(value);
    fetch(`/api/posts/${post.id}/like`, { method: 'POST', body: JSON.stringify({ liked: value }) }).catch(() => {});
  }

  let lastTap = 0;
  function onTap(e) {
    const now = Date.now();
    if (now - lastTap < 300) {
      toggleLike(true);
      const r = e.currentTarget.getBoundingClientRect();
      const id = now;
      setHearts(h => [...h, { id, x: e.clientX - r.left - 40, y: e.clientY - r.top - 40 }]);
      setTimeout(() => setHearts(h => h.filter(x => x.id !== id)), 700);
    }
    lastTap = now;
  }

  async function share() {
    const url = `${location.origin}/?post=${post.id}`;
    try { navigator.share ? await navigator.share({ title: 'CraftLoop', url }) : await navigator.clipboard.writeText(url); } catch {}
  }

  return (
    <section className="slide" ref={ref} onClick={onTap} style={{ background: post.color || '#000' }}>
      {post.video_url
        ? <video src={post.video_url} loop muted playsInline preload="metadata" />
        : <div className="placeholder"><IconScissors size={96} stroke={1} /></div>}

      {hearts.map(h => <IconHeart key={h.id} className="big-heart" size={80} fill="currentColor" style={{ left: h.x, top: h.y }} />)}

      <div className="actions" onClick={e => e.stopPropagation()}>
        <div className="avatar">{post.username[0].toUpperCase()}<span className="follow"><IconPlus size={14} stroke={3} /></span></div>
        <button onClick={() => toggleLike()} className={liked ? 'liked' : ''} aria-label="Like">
          <IconHeart size={34} fill={liked ? 'currentColor' : 'none'} />{fmt(likes)}
        </button>
        <button onClick={() => onComments(post)} aria-label="Comments"><IconMessageCircle size={34} />{fmt(post.comments)}</button>
        <button onClick={() => setSaved(!saved)} className={saved ? 'liked' : ''} aria-label="Save">
          <IconBookmark size={34} fill={saved ? 'currentColor' : 'none'} />Save
        </button>
        <button onClick={share} aria-label="Share"><IconShare3 size={34} />Share</button>
      </div>

      <div className="info">
        <p className="user">@{post.username}</p>
        <p className="caption">{post.caption}</p>
        {post.tags?.length > 0 && <p className="tags">{post.tags.map(t => '#' + t).join(' ')}</p>}
        <p className="material"><IconScissors size={14} /> Original craft · {post.username}</p>
      </div>
    </section>
  );
}

export default function Feed({ posts }) {
  const [sheet, setSheet] = useState(null);
  return (
    <>
      <div className="top-tabs">
        <span>Following</span><span className="active">For You</span>
        <IconSearch className="search" size={24} />
      </div>
      <main className="feed">
        {posts.map(p => <Slide key={p.id} post={p} onComments={setSheet} />)}
      </main>
      {sheet && (
        <>
          <div className="sheet-bg" onClick={() => setSheet(null)} />
          <div className="sheet">
            <h3>{fmt(sheet.comments)} comments</h3>
            <div className="list">Comments will show here.</div>
            <form onSubmit={e => e.preventDefault()}>
              <input className="input" style={{ marginBottom: 0 }} placeholder="Add a comment" />
              <button className="btn">Send</button>
            </form>
          </div>
        </>
      )}
    </>
  );
}
