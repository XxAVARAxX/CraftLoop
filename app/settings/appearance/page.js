'use client';
import { IconDeviceMobile, IconMoon, IconSun, IconCheck } from '@tabler/icons-react';
import { SubPage, Group, Row } from '@/components/SettingsUI';
import { api, useMe, refreshMe, applyTheme } from '@/lib/client';
import { useT } from '@/lib/i18n';

export default function Appearance() {
  const { user } = useMe();
  const t = useT();
  if (!user) return <div className="spinner" />;
  async function pick(v) {
    applyTheme(v);
    await api('/api/me', { method: 'PATCH', body: { theme: v } }).catch(() => {});
    refreshMe();
  }
  return (
    <SubPage title={t('appearance')}>
      <Group note="System follows your phone’s dark and light mode.">
        {[['system', IconDeviceMobile], ['dark', IconMoon], ['light', IconSun]].map(([v, I]) => (
          <Row key={v} icon={I} label={t(v)} onClick={() => pick(v)} chevron={false}
            right={(user.theme || 'system') === v ? <IconCheck size={22} style={{ color: 'var(--brand)' }} /> : <span style={{ width: 22 }} />} />
        ))}
      </Group>
    </SubPage>
  );
}
