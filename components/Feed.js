'use client';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { IconHeart, IconMessageCircle, IconBookmark, IconShare3, IconPlus, IconCheck, IconDots, IconVolume, IconVolumeOff, IconTrash, IconFlag, IconBan, IconPlayerPause, IconPlayerPlay, IconMusic } from '@tabler/icons-react';
import Avatar from './Avatar';
import Comments from './Comments';
import Sheet from './Sheet';
import ReportSheet from './ReportSheet';
import { toast } from './Toast';
import { api, useMe, fmt, mediaUrl, loginUrl } from '@/lib/client';
import PostMedia from './PostMedia';
import { musicInfo, soundId } from '@/lib/edit';
import SoundSheet from './SoundSheet';
import { IconMusicCog } from '@tabler/icons-react';

function Slide({ post, update, muted, setMuted, onComments, onMore, me }) {
  const ref = useRef(null);
  const pm = useRef(null);
  const router = useRouter();
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hearts, setHearts] = useState([]);
  const [flash, setFlash] = useState(false);
  const tap = useRef({ t: 0, timer: null });
  const isMe = me && me.id === post.user_id;

  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.isIntersecting) { setPaused(false); pm.current?.restart(); }
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  function need() { if (!me) { router.push(loginUrl()); return true; } return false; }

  async function like(on = !post.liked) {
    if (need()) return;
    if (on === post.liked) return;
    update({ liked: on, likes: post.likes + (on ? 1 : -1) });
    try { await api(`/api/posts/${post.id}/like`, { method: 'POST', body: { on } }); }
    catch { update({ liked: !on, likes: post.likes }); }
  }

  async function save() {
    if (need()) return;
    const on = !post.saved;
    update({ saved: on, saves: post.saves + (on ? 1 : -1) });
    toast(on ? 'Saved' : 'Removed from saved');
    api(`/api/posts/${post.id}/save`, { method: 'POST', body: { on } }).catch(() => {});
  }

  async function follow() {
    if (need()) return;
    update({ following: true }, post.user_id);
    api(`/api/users/${post.username}/follow`, { method: 'POST', body: { on: true } }).catch(() => {});
  }

  async function share() {
    const url = `${location.origin}/p/${post.id}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Meko', text: post.caption || 'Check this craft', url });
      else { await navigator.clipboard.writeText(url); toast('Link copied'); }
    } catch {}
  }

  function onTap(e) {
    const now = Date.now();
    const t = tap.current;
    if (now - t.t < 280) {
      clearTimeout(t.timer);
      like(true);
      const r = ref.current.getBoundingClientRect();
      const id = now;
      setHearts(h => [...h, { id, x: e.clientX - r.left - 45, y: e.clientY - r.top - 45 }]);
      setTimeout(() => setHearts(h => h.filter(x => x.id !== id)), 800);
      t.t = 0;
      return;
    }
    t.t = now;
    t.timer = setTimeout(() => {
      const hasSound = post.media_type === 'video' || post.edit?.music;
      if (!hasSound) return;
      if (muted) {
        setMuted(false);
        // start sound inside the tap so iPhone allows it
        const v = pm.current?.video, a = pm.current?.audio;
        if (v && post.edit?.original !== false) v.muted = false;
        v?.play().catch(() => {}); a?.play().catch(() => {});
        setPaused(false);
      } else if (post.media_type === 'video') setPaused(p => !p);
      setFlash(true); setTimeout(() => setFlash(false), 600);
    }, 280);
  }

  const src = mediaUrl(post.media_key);
  const sid = soundId(post);
  const info = musicInfo(post.edit?.music, post.username) || { title: 'Original sound', artist: '@' + post.username };
  return (
    <section className={`slide ${visible && !paused && !muted ? 'playing' : ''}`} ref={ref} onClick={onTap}>
      <PostMedia ref={pm} kind={post.media_type} src={src} poster={mediaUrl(post.thumb_key)} edit={post.edit || {}}
        soundUrl={mediaUrl(post.sound_key)} playing={visible && !paused} muted={muted} />

      {hearts.map(h => <IconHeart key={h.id} className="big-heart" size={90} fill="currentColor" stroke={0} style={{ left: h.x, top: h.y }} />)}
      {flash && <div className="flash">{muted ? <IconVolumeOff size={40} /> : paused ? <IconPlayerPause size={40} /> : <IconPlayerPlay size={40} />}</div>}

      <div className="actions" onClick={e => e.stopPropagation()}>
        <div className="avatar-wrap">
          <Link href={`/u/${post.username}`}><Avatar user={post} size={48} /></Link>
          {!isMe && !post.following && <button className="follow" onClick={follow} aria-label="Follow"><IconPlus size={14} stroke={3} /></button>}
          {!isMe && post.following && <span className="follow done"><IconCheck size={14} stroke={3} /></span>}
        </div>
        <button onClick={() => like()} className={post.liked ? 'liked' : ''} aria-label="Like">
          <IconHeart size={34} fill={post.liked ? 'currentColor' : 'none'} />{fmt(post.likes)}
        </button>
        <button onClick={() => onComments(post)} aria-label="Comments"><IconMessageCircle size={34} />{fmt(post.comments)}</button>
        <button onClick={save} className={post.saved ? 'saved' : ''} aria-label="Save">
          <IconBookmark size={34} fill={post.saved ? 'currentColor' : 'none'} />{fmt(post.saves)}
        </button>
        <button onClick={share} aria-label="Share"><IconShare3 size={34} />Share</button>
        <button onClick={() => onMore(post)} aria-label="More options"><IconDots size={30} /></button>
        {(post.media_type === 'video' || post.edit?.music) && (
          <button onClick={() => { setMuted(!muted); if (muted) pm.current?.play(); }} aria-label={muted ? 'Sound on' : 'Mute'}>
            {muted ? <IconVolumeOff size={26} /> : <IconVolume size={26} />}
          </button>
        )}
        {sid && <Link href={`/sound/${encodeURIComponent(sid)}`} className="disc" aria-label="Sound">{info.cover ? <img src={info.cover} alt="" /> : <span className="disc-in" />}</Link>}
      </div>

      <div className="info" onClick={e => e.stopPropagation()}>
        <Link href={`/u/${post.username}`} className="user">@{post.username}</Link>
        {post.caption && <p className="caption">{post.caption.replace(/#[\w]+/g, '').trim()}</p>}
        {sid && (
          <p className="music-tag"><Link href={`/sound/${encodeURIComponent(sid)}`}><IconMusic size={14} /> {info.title}{info.artist ? ` · ${info.artist}` : ''}{info.license ? ` · ${info.license}` : ''}</Link></p>
        )}
        {post.tags?.length > 0 && (
          <p className="tags">{post.tags.map(t => <Link key={t} href={`/discover?tag=${t}`}>#{t} </Link>)}</p>
        )}
      </div>
    </section>
  );
}

export default function Feed({ posts, setPosts, startId, empty }) {
  const { user } = useMe();
  const router = useRouter();
  const box = useRef(null);
  const [muted, setMuted] = useState(true);
  const [comments, setComments] = useState(null);
  const [more, setMore] = useState(null);
  const [report, setReport] = useState(null);
  const [soundFor, setSoundFor] = useState(null);

  useEffect(() => {
    if (!startId || !posts?.length) return;
    const i = posts.findIndex(p => String(p.id) === String(startId));
    if (i > 0) box.current.scrollTo({ top: i * box.current.clientHeight });
  }, [startId, posts?.length]);

  function update(id, patch, byUser) {
    setPosts(ps => ps.map(p => (p.id === id || (byUser && p.user_id === byUser)) ? { ...p, ...patch } : p));
  }

  async function block(post) {
    if (!user) return router.push(loginUrl());
    await api(`/api/users/${post.username}/block`, { method: 'POST', body: { on: true } });
    setPosts(ps => ps.filter(p => p.user_id !== post.user_id));
    setMore(null);
    toast(`@${post.username} blocked`);
  }

  async function remove(post) {
    await api(`/api/posts/${post.id}`, { method: 'DELETE' });
    setPosts(ps => ps.filter(p => p.id !== post.id));
    setMore(null);
    toast('Post deleted');
  }

  return (
    <>
      <main className="feed" ref={box}>
        {posts === null && <section className="slide"><div className="spinner" /></section>}
        {posts?.length === 0 && <section className="slide empty">{empty}</section>}
        {posts?.map(p => (
          <Slide key={p.id} post={p} me={user} muted={muted} setMuted={setMuted}
            update={(patch, byUser) => update(p.id, patch, byUser)} onComments={setComments} onMore={setMore} />
        ))}
      </main>
      {comments && <Comments post={comments} onClose={() => setComments(null)}
        onCount={n => update(comments.id, { comments: n })} />}
      {more && (
        <Sheet title="Options" onClose={() => setMore(null)} height="auto">
          {user?.id === more.user_id
            ? <>
                <button className="menu-item" onClick={() => { setSoundFor(more); setMore(null); }}><IconMusicCog size={22} /> Edit sound</button>
                <button className="menu-item danger" onClick={() => remove(more)}><IconTrash size={22} /> Delete post</button>
              </>
            : <>
                <button className="menu-item danger" onClick={() => { if (!user) return router.push(loginUrl()); setReport(more); setMore(null); }}><IconFlag size={22} /> Report post</button>
                <button className="menu-item" onClick={() => block(more)}><IconBan size={22} /> Block @{more.username}</button>
              </>}
        </Sheet>
      )}
      {report && <ReportSheet type="post" id={report.id} onClose={() => setReport(null)} />}
      {soundFor && <SoundSheet post={soundFor} onClose={() => setSoundFor(null)} onSaved={d => update(soundFor.id, { edit: d.edit, sound_key: d.sound_key })} />}
    </>
  );
}
