'use client';
import Link from 'next/link';
import { IconHeart, IconPhoto } from '@tabler/icons-react';
import { mediaUrl, fmt } from '@/lib/client';

export default function PostGrid({ posts, from, empty }) {
  if (!posts) return <div className="spinner" />;
  if (!posts.length) return <p className="muted center pad">{empty}</p>;
  return (
    <div className="grid">
      {posts.map(p => (
        <Link key={p.id} href={`/p/${p.id}?from=${encodeURIComponent(from)}`} className="tile">
          {p.media_type === 'video'
            ? <video src={mediaUrl(p.media_key) + '#t=0.1'} muted playsInline preload="metadata" />
            : <img src={mediaUrl(p.media_key)} alt="" loading="lazy" />}
          <span className="tile-meta"><IconHeart size={14} /> {fmt(p.likes)}</span>
          {p.media_type !== 'video' && <IconPhoto size={16} className="tile-kind" />}
        </Link>
      ))}
    </div>
  );
}
