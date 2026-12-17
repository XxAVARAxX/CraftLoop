'use client';
import { IconMail, IconPhone, IconBrandInstagram, IconWorld } from '@tabler/icons-react';
import { SubPage, Group, Row } from '@/components/SettingsUI';
import { useT } from '@/lib/i18n';

export default function Contact() {
  const t = useT();
  return (
    <SubPage title={t('contact')}>
      <Group note="Questions, problems or ideas? We usually answer within a few days.">
        <Row icon={IconMail} label={t('email')} sub="ryadh.benamor@gmail.com" onClick={() => (location.href = 'mailto:ryadh.benamor@gmail.com')} />
        <Row icon={IconPhone} label={t('phone')} sub="+49 176 24609121" onClick={() => (location.href = 'tel:+4917624609121')} />
        <Row icon={IconBrandInstagram} label="Instagram" value="Coming soon" chevron={false} />
        <Row icon={IconWorld} label="Website" value="Coming soon" chevron={false} />
      </Group>
    </SubPage>
  );
}
