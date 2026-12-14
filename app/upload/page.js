'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Upload() {
  const [msg, setMsg] = useState('');
  const router = useRouter();
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const res = await fetch('/api/posts', { method: 'POST', body: JSON.stringify(data) });
    if (res.ok) router.push('/');
    else setMsg((await res.json()).error || 'Something went wrong');
  }
  return (
    <div className="page">
      <h1>Post your craft</h1>
      <form onSubmit={submit}>
        <input className="input" name="video_url" placeholder="Video link (.mp4)" required />
        <textarea className="input" name="caption" rows={3} placeholder="What did you make?" />
        <input className="input" name="tags" placeholder="#pottery #handmade" />
        {msg && <p className="muted" style={{ marginBottom: 12 }}>{msg}</p>}
        <button className="btn" style={{ width: '100%' }}>Post</button>
      </form>
    </div>
  );
}
