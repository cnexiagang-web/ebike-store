import Link from 'next/link';
import { periodStats, eur, num, pct, dt, bestSellers, isPaid } from '@/lib/admin/admin-stats';
import { liveVisitors, topOver } from '@/lib/admin/analytics';
import BarChart from '@/components/admin/BarChart';
import LiveCount from '@/components/admin/LiveCount';
import TopList from '@/components/admin/TopList';

export const metadata = { title: 'Overview' };

const RANGES = { 1: 'Today', 7: '7 days', 30: '30 days', 90: '90 days' };

async function DashboardInner({ searchParams }) {
  const sp = await searchParams;
  const n = RANGES[sp.r] ? Number(sp.r) : 30;
  const [s, live] = await Promise.all([periodStats(n), liveVisitors()]);
  const top = await topOver(s.days, 'pages', 8);
  const sources = await topOver(s.days, 'ref', 8);
  const best = bestSellers(s.orders, 8);
  const recent = s.orders.slice(0, 8);
  const t = s.totals;
  const funnel = [
    ['Visitors', t.uv], ['Added to cart', t.atcu], ['Started checkout', t.cou], ['Purchased', s.sum.orders],
  ];
  const fmax = Math.max(1, ...funnel.map((f) => f[1]));
  const short = (d) => d.slice(8, 10) + '/' + d.slice(5, 7);
  return (
    <>
      <div className="ad-top">
        <div><h1>Overview</h1><p>Sales and visitors – {RANGES[n]}</p></div>
        <div className="ad-tabs">{Object.entries(RANGES).map(([k, v]) => <Link key={k} href={`/admin?r=${k}`} className={Number(k) === n ? 'is-active' : ''}>{v}</Link>)}</div>
      </div>
      <div className="ad-kpis">
        <div className="ad-kpi"><div className="ad-kpi__label">Revenue</div><div className="ad-kpi__value">{eur(s.sum.revenue)}</div><div className="ad-kpi__sub">{num(s.sum.items)} items sold</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Orders</div><div className="ad-kpi__value">{num(s.sum.orders)}</div><div className="ad-kpi__sub">Avg. order {eur(s.sum.aov)}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Visitors</div><div className="ad-kpi__value">{num(t.uv)}</div><div className="ad-kpi__sub">{num(t.pv)} page views</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Conversion rate</div><div className="ad-kpi__value">{pct(s.sum.orders, t.uv)}</div><div className="ad-kpi__sub">Purchases / visitors</div></div>
        <div className="ad-kpi ad-kpi--live"><div className="ad-kpi__label">Online now</div><div className="ad-kpi__value"><LiveCount initial={live.length} /></div><div className="ad-kpi__sub"><Link href="/admin/live">View live →</Link></div></div>
      </div>
      <div className="ad-grid">
        <div className="ad-cols ad-cols--21">
          <div className="ad-card">
            <h2>Revenue per day <span className="ad-help">grey = visitors</span></h2>
            <BarChart data={s.byDay.map((d, i) => ({ ...d, uv: s.traffic[i]?.uv || 0 }))} value={(d) => d.revenue} secondary={(d) => d.uv * Math.max(1, ...s.byDay.map((x) => x.revenue)) / Math.max(1, ...s.traffic.map((x) => x.uv))} label={(d) => short(d.day)} format={eur} />
          </div>
          <div className="ad-card">
            <h2>Purchase funnel</h2>
            <div className="ad-funnel">
              {funnel.map(([l, v], i) => (
                <div className="ad-funnel__step" key={l}>
                  <span>{l}</span>
                  <div className="ad-funnel__bar"><span style={{ width: `${(v / fmax) * 100}%` }} /></div>
                  <strong className="num">{num(v)}{i > 0 && <small className="ad-help"> {pct(v, funnel[i - 1][1])}</small>}</strong>
                </div>
              ))}
            </div>
            <p className="ad-help" style={{ marginTop: 10 }}>Visitors from Google Ads clicks: {num(t.ads)}</p>
          </div>
        </div>
        <div className="ad-cols">
          <div className="ad-card">
            <h2>Recent orders <Link href="/admin/orders">All →</Link></h2>
            {recent.length ? (
              <div className="ad-table-wrap"><table className="ad-table"><tbody>
                {recent.map((o) => (
                  <tr key={o.id}>
                    <td><Link href={`/admin/orders/${o.id}`}>#{o.number}</Link><div className="ad-help">{dt(o.created)}</div></td>
                    <td>{o.name || o.email}</td>
                    <td>{isPaid(o) ? <span className="ad-badge ad-badge--good">paid</span> : <span className="ad-badge ad-badge--warn">{o.paymentStatus}</span>}</td>
                    <td className="num"><strong>{eur(o.total)}</strong></td>
                  </tr>
                ))}
              </tbody></table></div>
            ) : <p className="ad-empty">No orders in this period yet.</p>}
          </div>
          <div className="ad-card">
            <h2>Bestsellers <Link href="/admin/bestsellers">All →</Link></h2>
            {best.length ? (
              <ul className="ad-list">
                {best.map((b) => (
                  <li key={b.key}><span className="ad-lbl">{b.handle ? <Link href={`/admin/products/${b.handle}`}>{b.title}</Link> : b.title}</span><span className="ad-help">{num(b.qty)}×</span><strong>{eur(b.revenue)}</strong></li>
                ))}
              </ul>
            ) : <p className="ad-empty">No sales yet.</p>}
          </div>
        </div>
        <div className="ad-cols">
          <div className="ad-card">
            <h2>Most visited pages <Link href="/admin/analytics">Analytics →</Link></h2>
            <TopList rows={top} link />
          </div>
          <div className="ad-card">
            <h2>Traffic sources</h2>
            <TopList rows={sources} empty="No external sources yet – direct visits are not counted." />
          </div>
        </div>
      </div>
    </>
  );
}

// Shows the real error instead of the generic "Admin could not be loaded" page.
export default async function Dashboard(props) {
  try { return await DashboardInner(props); }
  catch (e) {
    if (e?.digest?.startsWith?.('NEXT_')) throw e;
    console.error('admin page failed', e);
    return <div className="ad-card"><p className="ad-error">This page could not be loaded: {String(e?.message || e)}</p><pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{String(e?.stack || '').split('\n').slice(0, 8).join('\n')}</pre><p className="ad-help">Reload the page to try again.</p></div>;
  }
}
