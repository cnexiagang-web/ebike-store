import { num } from '@/lib/admin/admin-stats';

export default function TopList({ rows, link, empty = 'No data yet.' }) {
  if (!rows.length) return <p className="ad-empty">{empty}</p>;
  const max = Math.max(...rows.map((r) => r[1]));
  return (
    <ul className="ad-list">
      {rows.map(([k, v]) => (
        <li key={k}>
          <span className="ad-lbl">{link ? <a href={k} target="_blank" rel="noreferrer">{k}</a> : k}</span>
          <span className="ad-meter"><span style={{ width: `${(v / max) * 100}%` }} /></span>
          <strong className="num">{num(v)}</strong>
        </li>
      ))}
    </ul>
  );
}
