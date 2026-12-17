'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { IconUser, IconUserEdit, IconLayoutGrid, IconLanguage, IconMoon, IconShare3, IconBan, IconMail, IconUsers, IconFileText, IconLock, IconShieldCheck, IconLogout, IconCategory } from '@tabler/icons-react';
import CoinIcon from '@/components/CoinIcon';
import { SubPage, Group, Row } from '@/components/SettingsUI';
import { toast } from '@/components/Toast';
import { api, useMe } from '@/lib/client';
import { useT, LANGS } from '@/lib/i18n';

export default function Settings() {
  const router = useRouter();
  const { user, loaded } = useMe();
  const t = useT();

  useEffect(() => { if (loaded && !user) router.replace('/auth?next=/settings'); }, [loaded, user]);
  if (!user) return <div className="spinner" />;

  async function share() {
    const url = `${location.origin}/u/${user.username}`;
    try {
      if (navigator.share) await navigator.share({ title: `@${user.username} on Meko`, url });
      else { await navigator.clipboard.writeText(url); toast('Profile link copied'); }
    } catch {}
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    location.href = '/';
  }

  return (
    <SubPage title={t('settings')}>
      <Group title={t('account')}>
        <Row icon={IconUser} label={t('account')} href="/settings/account" />
        <Row icon={IconUserEdit} label={t('editProfile')} href="/settings/profile" />
        <Row icon={IconCategory} label="Your crafts" value={user.categories?.length ? `${user.categories.length} chosen` : null} href="/settings/categories" />
        <Row icon={CoinIcon} label="Wallet" value={`${user.coins ?? 0} coins`} href="/settings/wallet" />
        <Row icon={IconShare3} label={t('shareProfile')} onClick={share} />
      </Group>

      <Group title={t('activity')}>
        <Row icon={IconLayoutGrid} label={t('managePosts')} href="/settings/posts" />
        <Row icon={IconLanguage} label={t('language')} value={LANGS.find(l => l.id === t.lang)?.native} href="/settings/language" />
        <Row icon={IconMoon} label={t('appearance')} value={t(user.theme || 'system')} href="/settings/appearance" />
      </Group>

      <Group title={t('privacySafety')}>
        <Row icon={IconBan} label={t('blocked')} href="/settings/blocked" />
        {user.is_admin && <Row icon={IconShieldCheck} label={t('moderation')} href="/admin" />}
      </Group>

      <Group title={t('support')}>
        <Row icon={IconMail} label={t('contact')} href="/settings/contact" />
        <Row icon={IconUsers} label={t('guidelines')} href="/guidelines" />
        <Row icon={IconFileText} label={t('terms')} href="/terms" />
        <Row icon={IconLock} label={t('privacy')} href="/privacy" />
      </Group>

      <Group>
        <Row icon={IconLogout} label={t('logout')} onClick={logout} chevron={false} danger />
      </Group>
      <p className="muted small center">Meko</p>
    </SubPage>
  );
}
