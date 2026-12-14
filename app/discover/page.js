const cats = ['Pottery', 'Knitting', 'Woodwork', 'Painting', 'Jewelry', 'Sewing', 'Paper', 'Resin', 'Embroidery', 'Candles'];
const colors = ['#7a4a32', '#3a5a52', '#5a4630', '#4a3a5a', '#2f4a5a', '#5a3a3a'];

export default function Discover() {
  return (
    <div className="page">
      <input className="input" placeholder="Search crafts and makers" />
      <div style={{ marginBottom: 16 }}>{cats.map(c => <span key={c} className="chip">{c}</span>)}</div>
      <div className="grid">{Array.from({ length: 12 }, (_, i) => <div key={i} style={{ background: colors[i % 6] }} />)}</div>
    </div>
  );
}
