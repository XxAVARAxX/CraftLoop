import { mediaUrl } from '@/lib/client';

export default function Avatar({ user, size = 40 }) {
  const src = mediaUrl(user?.avatar_key);
  const letter = (user?.display_name || user?.username || '?')[0].toUpperCase();
  return (
    <span className="av" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {src ? <img src={src} alt="" /> : letter}
    </span>
  );
}
