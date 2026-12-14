export default function Profile() {
  const stats = [['12', 'Following'], ['340', 'Followers'], ['2.1K', 'Likes']];
  return (
    <div className="page" style={{ textAlign: 'center' }}>
      <div className="avatar" style={{ width: 88, height: 88, margin: '0 auto 10px', fontSize: 32, color: '#fff' }}>C</div>
      <h1 style={{ marginBottom: 14 }}>@craftloop</h1>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 28, marginBottom: 16 }}>
        {stats.map(([n, l]) => <div key={l}><b>{n}</b><p className="muted" style={{ fontSize: 13 }}>{l}</p></div>)}
      </div>
      <button className="btn" style={{ marginBottom: 20 }}>Edit profile</button>
      <div className="grid">{Array.from({ length: 9 }, (_, i) => <div key={i} style={{ background: 'var(--line)' }} />)}</div>
    </div>
  );
}
