'use client';
import { useState } from 'react';
import { IconSearch, IconCheck } from '@tabler/icons-react';
import { CATEGORY_GROUPS } from '@/lib/categories';

// Grouped chips with search. multiple: pick many (profile); otherwise one (post / discover).
export default function CategoryPicker({ value, onChange, multiple = true, max = 15 }) {
  const [q, setQ] = useState('');
  const sel = multiple ? value || [] : value ? [value] : [];
  const s = q.trim().toLowerCase();

  function toggle(id) {
    if (!multiple) return onChange(value === id ? null : id);
    if (sel.includes(id)) onChange(sel.filter(x => x !== id));
    else if (sel.length < max) onChange([...sel, id]);
  }

  const groups = CATEGORY_GROUPS.map(g => ({ ...g, items: g.items.filter(([id, name]) => !s || name.toLowerCase().includes(s) || id.includes(s)) })).filter(g => g.items.length);
  return (
    <div className="catpick">
      <div className="search-box">
        <IconSearch size={20} className="muted" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search crafts and trades" aria-label="Search categories" />
      </div>
      {groups.map(g => (
        <section key={g.name}>
          <h3>{g.name}</h3>
          <div className="catpick-chips">
            {g.items.map(([id, name]) => (
              <button type="button" key={id} className={`chip ${sel.includes(id) ? 'on' : ''}`} onClick={() => toggle(id)}>
                {sel.includes(id) && <IconCheck size={14} stroke={3} />} {name}
              </button>
            ))}
          </div>
        </section>
      ))}
      {!groups.length && <p className="muted center pad">Nothing found. Pick “Something else”.</p>}
    </div>
  );
}
