'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconHome, IconCompass, IconPlus, IconMessage, IconUser } from '@tabler/icons-react';

const items = [
  { href: '/', label: 'Home', Icon: IconHome },
  { href: '/discover', label: 'Discover', Icon: IconCompass },
  { href: '/upload', label: '', Icon: IconPlus, post: true },
  { href: '/inbox', label: 'Inbox', Icon: IconMessage },
  { href: '/profile', label: 'Profile', Icon: IconUser },
];

export default function BottomNav() {
  const path = usePathname();
  return (
    <nav className={`nav ${path === '/' ? 'on-video' : ''}`}>
      {items.map(({ href, label, Icon, post }) => (
        <Link key={href} href={href} aria-label={label || 'Post'}
          className={post ? 'post' : path === href ? 'active' : ''}>
          <Icon size={post ? 22 : 26} stroke={post ? 2.5 : 1.8} />
          {label && <span>{label}</span>}
        </Link>
      ))}
    </nav>
  );
}
