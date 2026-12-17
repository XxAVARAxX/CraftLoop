'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { IconHome, IconCompass, IconPlus, IconMessage, IconUser } from '@tabler/icons-react';
import { useMe } from '@/lib/client';
import { useT } from '@/lib/i18n';

const HIDE = [/^\/upload/, /^\/auth/, /^\/inbox\/.+/, /^\/settings/, /^\/welcome/];

export default function BottomNav() {
  const path = usePathname();
  const { user, unread } = useMe();
  const t = useT();
  if (HIDE.some(r => r.test(path))) return null;
  const dark = path === '/' || path.startsWith('/p/');
  const items = [
    { href: '/', label: t('home'), Icon: IconHome },
    { href: '/discover', label: t('discover'), Icon: IconCompass },
    { href: user ? '/upload' : '/auth?next=/upload', label: '', Icon: IconPlus, post: true },
    { href: user ? '/inbox' : '/auth?next=/inbox', label: t('inbox'), Icon: IconMessage, badge: unread },
    { href: user ? '/profile' : '/auth?next=/profile', label: t('profile'), Icon: IconUser },
  ];
  return (
    <nav className={`nav ${dark ? 'on-video' : ''}`}>
      {items.map(({ href, label, Icon, post, badge }) => {
        const active = href === '/' ? path === '/' : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-label={label || 'Post'} className={post ? 'post' : active ? 'active' : ''}>
            <span style={{ position: 'relative', display: 'flex' }}>
              <Icon size={post ? 22 : 26} stroke={post ? 2.5 : active ? 2.2 : 1.8} />
              {badge > 0 && <span className="badge">{badge > 9 ? '9+' : badge}</span>}
            </span>
            {label && <span>{label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}
