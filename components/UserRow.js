import Link from 'next/link';
import Avatar from './Avatar';

export default function UserRow({ user, right, href, sub }) {
  return (
    <Link href={href || `/u/${user.username}`} className="row">
      <Avatar user={user} size={48} />
      <div className="row-text">
        <b>{user.display_name || user.username}</b>
        <span className="muted">{sub ?? '@' + user.username}</span>
      </div>
      {right}
    </Link>
  );
}
