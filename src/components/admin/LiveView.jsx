'use client';
import { useEffect, useState } from 'react';

const flag = (c) => (c && c.length === 2 ? String.fromCodePoint(...[...c.toUpperCase()].map((x) => 127397 + x.charCodeAt(0))) : '🌐');
const ago = (t) => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? `${s} s ago` : `${Math.round(s / 60)} min ago`; };
const kind = (p = '') => p.startsWith('/checkout') ? ['Checkout', 'ad-badge--good'] : p.startsWith('/cart') ? ['Cart', 'ad-badge--warn'] : p.startsWith('/products/') ? ['Product', 'ad-badge--dark'] : p.startsWith('/collections/') ? ['Collection', 'ad-badge--muted'] : p === '/' ? ['Home', 'ad-badge--muted'] : ['Page', 'ad-badge--muted'];

export default function LiveView({ initial }) {
  const [rows, setRows] = useState(initial);
  const [, tick] = useState(0);
  useEffect(() => {
    const load = () => fetch('/api/admin/live', { cache: 'no-store' }).then((r) => r.json()).then((j) => setRows(j.visitors || [])).catch(() => {});
    const t = setInterval(load, 15000);
    const t2 = setInterval(() => tick((x) => x + 1), 1000);
    return () => { clearInterval(t); clearInterval(t2); };
  }, []);
  const byPage = {};
  for (const r of rows) byPage[r.p] = (byPage[r.p] || 0) + 1;
  const inCheckout = rows.filter((r) => (r.p || '').startsWith('/checkout')).length;
  const inCart = rows.filter((r) => (r.p || '').startsWith('/cart')).length;
  return (
    <>
      <div className="ad-kpis">
        <div className="ad-kpi ad-kpi--live"><div className="ad-kpi__label">Online</div><div className="ad-kpi__value"><span className="ad-dot" />{rows.length}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">In checkout</div><div className="ad-kpi__value">{inCheckout}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">In cart</div><div className="ad-kpi__value">{inCart}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Mobile</div><div className="ad-kpi__value">{rows.filter((r) => r.m).length}</div></div>
      </div>
      <div className="ad-cols ad-cols--21">
        <div className="ad-card">
          <h2>Visitors</h2>
          {rows.length ? (
            <div className="ad-table-wrap"><table className="ad-table"><thead><tr><th></th><th>Page</th><th>Location</th><th>Device</th><th>Last active</th></tr></thead><tbody>
              {rows.map((r) => { const [k, c] = kind(r.p); return (
                <tr key={r.id} className="ad-live-row">
                  <td><span className="ad-dot" /></td>
                  <td><span className={`ad-badge ${c}`}>{k}</span> <a href={r.p} target="_blank" rel="noreferrer">{r.p}</a></td>
                  <td>{flag(r.c)} {r.ci || r.c || '–'}</td>
                  <td>{r.m ? 'Mobile' : 'Desktop'}</td>
                  <td className="ad-help" suppressHydrationWarning>{r.t ? ago(r.t) : ''}</td>
                </tr>
              ); })}
            </tbody></table></div>
          ) : <p className="ad-empty">Nobody is in the shop right now.</p>}
        </div>
        <div className="ad-card">
          <h2>Open pages</h2>
          {Object.keys(byPage).length ? <ul className="ad-list">{Object.entries(byPage).sort((a, b) => b[1] - a[1]).map(([p, n]) => <li key={p}><span className="ad-lbl">{p}</span><strong>{n}</strong></li>)}</ul> : <p className="ad-empty">–</p>}
        </div>
      </div>
    </>
  );
}
