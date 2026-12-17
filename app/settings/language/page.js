'use client';
import { IconCheck } from '@tabler/icons-react';
import { SubPage, Group, Row } from '@/components/SettingsUI';
import { api, useMe, refreshMe } from '@/lib/client';
import { useT, LANGS, applyLang } from '@/lib/i18n';

export default function Language() {
  const { user } = useMe();
  const t = useT();
  async function pick(id) {
    applyLang(id);
    if (user) { await api('/api/me', { method: 'PATCH', body: { lang: id } }).catch(() => {}); refreshMe(); }
  }
  return (
    <SubPage title={t('language')}>
      <Group note="Menus, buttons and settings change language. Posts and comments stay as people wrote them.">
        {LANGS.map(l => (
          <Row key={l.id} label={l.native} sub={l.native !== l.name ? l.name : null} onClick={() => pick(l.id)} chevron={false}
            right={t.lang === l.id ? <IconCheck size={22} style={{ color: 'var(--brand)' }} /> : <span style={{ width: 22 }} />} />
        ))}
      </Group>
    </SubPage>
  );
}
