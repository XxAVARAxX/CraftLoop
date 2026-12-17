'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';

export function SubPage({ title, children, right }) {
  const router = useRouter();
  return (
    <div className="page set-page">
      <div className="page-head">
        <button onClick={() => (history.length > 1 ? router.back() : router.push('/settings'))} aria-label="Back" className="icon-btn"><IconChevronLeft size={28} className="flip-rtl" /></button>
        <h1 className="small-title">{title}</h1>
        {right || <span style={{ width: 44 }} />}
      </div>
      {children}
    </div>
  );
}

export function Group({ title, children, note }) {
  return (
    <section className="set-group">
      {title && <h2>{title}</h2>}
      <div className="set-card">{children}</div>
      {note && <p className="set-note">{note}</p>}
    </section>
  );
}

export function Row({ icon: Icon, label, value, sub, href, onClick, danger, chevron = true, right }) {
  const body = (
    <>
      {Icon && <Icon size={22} className="set-ic" />}
      <span className="set-text">
        <span>{label}</span>
        {sub && <small>{sub}</small>}
      </span>
      {value != null && <span className="set-val">{value}</span>}
      {right}
      {chevron && !right && <IconChevronRight size={18} className="set-chev flip-rtl" />}
    </>
  );
  const cls = `set-row ${danger ? 'danger' : ''}`;
  if (href) return <Link href={href} className={cls}>{body}</Link>;
  return <button type="button" className={cls} onClick={onClick}>{body}</button>;
}
