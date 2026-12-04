import Link from 'next/link';
import { lastDays, dailyStats, topOver, uniqueOver } from '@/lib/admin/analytics';
import { ordersSince, revenueByDay, summarize, eur, num, pct } from '@/lib/admin/admin-stats';
import BarChart from '@/components/admin/BarChart';
import TopList from '@/components/admin/TopList';

export const metadata = { title: 'Analytics' };
const RANGES = { 7: '7 days', 30: '30 days', 90: '90 days' };
const COUNTRY = new Intl.DisplayNames(['en'], { type: 'region' });

async function AnalyticsInner({ searchParams }) {
  const sp = await searchParams;
  const n = RANGES[sp.r] ? Number(sp.r) : 30;
  const days = lastDays(n);
  const [traffic, uv, pages, refs, devs, countries, orders] = await Promise.all([
    dailyStats(days), uniqueOver(days), topOver(days, 'pages', 25), topOver(days, 'ref', 15), topOver(days, 'dev', 5), topOver(days, 'country', 15), ordersSince(n),
  ]);
  const sum = summarize(orders);
  const pv = traffic.reduce((a, d) => a + d.pv, 0);
  const byDay = revenueByDay(orders, days);
  const short = (d) => d.slice(8, 10) + '/' + d.slice(5, 7);
  let cname = (c) => { try { return COUNTRY.of(c) || c; } catch { return c; } };
  return (
    <>
      <div className="ad-top">
        <div><h1>Analytics</h1><p>Anonymous, cookie-free visitor stats + sales.</p></div>
        <div className="ad-tabs">{Object.entries(RANGES).map(([k, v]) => <Link key={k} href={`/admin/analytics?r=${k}`} className={Number(k) === n ? 'is-active' : ''}>{v}</Link>)}</div>
      </div>
      <div className="ad-kpis">
        <div className="ad-kpi"><div className="ad-kpi__label">Visitors</div><div className="ad-kpi__value">{num(uv)}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Page views</div><div className="ad-kpi__value">{num(pv)}</div><div className="ad-kpi__sub">{uv ? (pv / uv).toFixed(1) : 0} per visitor</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Revenue</div><div className="ad-kpi__value">{eur(sum.revenue)}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Conversion rate</div><div className="ad-kpi__value">{pct(sum.orders, uv)}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Revenue / visitor</div><div className="ad-kpi__value">{eur(uv ? sum.revenue / uv : 0)}</div></div>
      </div>
      <div className="ad-grid">
        <div className="ad-cols">
          <div className="ad-card"><h2>Visitors per day</h2><BarChart data={traffic} value={(d) => d.uv} label={(d) => short(d.day)} format={num} /></div>
          <div className="ad-card"><h2>Revenue per day</h2><BarChart data={byDay} value={(d) => d.revenue} label={(d) => short(d.day)} format={eur} /></div>
        </div>
        <div className="ad-cols">
          <div className="ad-card"><h2>Pages</h2><TopList rows={pages} link /></div>
          <div className="ad-card"><h2>Sources</h2><TopList rows={refs} empty="No external sources yet." /></div>
        </div>
        <div className="ad-cols">
          <div className="ad-card"><h2>Devices</h2><TopList rows={devs.map(([d, v]) => [d === 'Mobil' ? 'Mobile' : d, v])} /></div>
          <div className="ad-card"><h2>Countries</h2><TopList rows={countries.map(([c, v]) => [cname(c), v])} /></div>
        </div>
      </div>
    </>
  );
}

// Shows the real error instead of the generic "Admin could not be loaded" page.
export default async function Analytics(props) {
  try { return await AnalyticsInner(props); }
  catch (e) {
    if (e?.digest?.startsWith?.('NEXT_')) throw e;
    console.error('admin page failed', e);
    return <div className="ad-card"><p className="ad-error">This page could not be loaded: {String(e?.message || e)}</p><pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{String(e?.stack || '').split('\n').slice(0, 8).join('\n')}</pre><p className="ad-help">Reload the page to try again.</p></div>;
  }
}
