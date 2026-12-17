'use client';
import { useState } from 'react';
import Sheet from './Sheet';
import MusicPicker from './MusicPicker';
import { toast } from './Toast';
import { mediaUrl } from '@/lib/client';

// Change the music of a post that is already posted.
export default function SoundSheet({ post, onClose, onSaved }) {
  const [music, setMusic] = useState(post.edit?.music || null);
  const [original, setOriginal] = useState(post.edit?.original !== false);
  const [own, setOwn] = useState(null); // { file, url, name }
  const [busy, setBusy] = useState(false);
  const isVideo = post.media_type === 'video';

  function takeFile(f) {
    if (!/^(audio|video)\//.test(f.type) || f.size > 20 * 1024 * 1024) return toast('Choose an audio file up to 20 MB');
    if (own) URL.revokeObjectURL(own.url);
    setOwn({ file: f, url: URL.createObjectURL(f), name: f.name.replace(/\.[^.]+$/, '') });
    setMusic({ id: 'own', title: f.name.replace(/\.[^.]+$/, '').slice(0, 120), vol: music?.vol ?? 0.8 });
  }

  async function save() {
    setBusy(true);
    const fd = new FormData();
    fd.append('music', JSON.stringify(music));
    if (isVideo) fd.append('original', String(original));
    if (music?.id === 'own' && own) fd.append('sound', own.file, own.file.name);
    try {
      const r = await fetch(`/api/posts/${post.id}`, { method: 'PATCH', body: fd });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || 'Couldn’t save');
      onSaved(d); toast('Sound updated'); onClose();
    } catch (e) { toast(e.message); setBusy(false); }
  }

  return (
    <Sheet title="Edit sound" onClose={onClose} height="85dvh">
      <div className="sound-sheet">
        <MusicPicker value={music} onPick={setMusic} ownName={own?.name || (music?.id === 'own' ? music.title || 'Your sound' : null)}
          soundUrl={own?.url || mediaUrl(post.sound_key)} onOwnFile={takeFile} />
      </div>
      <div className="sound-foot">
        {music && (
          <label className="ed-slider">Music volume
            <input type="range" min="0" max="1" step="0.05" value={music.vol ?? 0.8} onChange={e => setMusic({ ...music, vol: Number(e.target.value) })} />
          </label>
        )}
        {isVideo && (
          <label className="ed-switch"><input type="checkbox" checked={original} onChange={e => setOriginal(e.target.checked)} /><span>Original sound of the video</span></label>
        )}
        <button className="btn full" style={{ marginTop: 12 }} disabled={busy} onClick={save}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </Sheet>
  );
}
