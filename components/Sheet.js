'use client';
import { IconX } from '@tabler/icons-react';

export default function Sheet({ title, onClose, children, height = '70dvh' }) {
  return (
    <>
      <div className="sheet-bg" onClick={onClose} />
      <div className="sheet" style={{ height }} role="dialog" aria-label={title}>
        <div className="sheet-head">
          <h3>{title}</h3>
          <button onClick={onClose} aria-label="Close"><IconX size={22} /></button>
        </div>
        {children}
      </div>
    </>
  );
}
