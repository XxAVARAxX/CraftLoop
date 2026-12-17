'use client';
import { use, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { IconMusic, IconPlayerPlay, IconPlayerPause, IconVideo } from '@tabler/icons-react';
import { SubPage } from '@/components/SettingsUI';
import PostGrid from '@/components/PostGrid';
import { api, fmt } from '@/lib/client';
import { musicInfo, musicUrl } from '@/lib/edit';

export default function SoundPage({ params }) {
  const id = decodeURIComponent(use(params).id);
  const router = useRouter();
  const [posts, setPosts] = useState(null);
  const [playing, setPlaying] = useState(false);
  const audio = useRef(null);

  useEffect(() => { api('/api/posts?sound=' + encodeURIComponent(id)).then(setPosts).catch(() => setPosts([])); }, [id]);
  useEffect(() => () => audio.current?.pause(), []);

  const origin = id.startsWith('post:') ? posts?.find(p => 'post:' + p.id === id) : null;
  const sample = posts?.find(p => p.edit?.music?.id === id);
  let info = sample ? musicInfo(sample.edit.music) : null;
  if (origin) info = { title: origin.edit?.music?.id === 'own' ? origin.edit.music.title || 'Original sound' : 'Original sound', artist: '@' + origin.username };
  const music = { id, title: info?.title, artist: info?.artist, cover: info?.cover };

  function toggle() {
    const a = audio.current || (audio.current = new Audio(musicUrl({ music })));
    a.onended = () => setPlaying(false);
    if (playing) { a.pause(); setPlaying(false); } else { a.play().catch(() => {}); setPlaying(true); }
  }
  function useSound() {
    audio.current?.pause();
    sessionStorage.setItem('meko-sound', JSON.stringify(music));
    router.push('/upload');
  }

  return (
    <SubPage title="Sound">
      <div className="sound-head">
        <div className="cover">{info?.cover ? <img src={info.cover} alt="" /> : <IconMusic size={40} />}</div>
        <div>
          <h1>{info?.title || '…'}</h1>
          <p className="muted">{info?.artist}</p>
          {posts && <p className="muted small">{fmt(posts.length)} {posts.length === 1 ? 'post' : 'posts'}</p>}
        </div>
      </div>
      {id.startsWith('ov:') && info && <p className="sound-license">“{info.title}” by {info.artist} · {info.license || 'Free licence'} · <a href={`https://openverse.org/audio/${id.slice(3)}`} target="_blank" rel="noreferrer">Source and licence</a></p>}
      {posts?.length > 0 && <div className="sound-actions">
        <button className="btn ghost" onClick={toggle}>{playing ? <IconPlayerPause size={18} /> : <IconPlayerPlay size={18} />} {playing ? 'Pause' : 'Play'}</button>
        <button className="btn" onClick={useSound}><IconVideo size={18} /> Use this sound</button>
      </div>}
      <PostGrid posts={posts} from={'sound=' + encodeURIComponent(id)} empty="No posts with this sound yet." />
    </SubPage>
  );
}
