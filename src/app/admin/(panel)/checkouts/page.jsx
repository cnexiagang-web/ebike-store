import Link from 'next/link';
import { stripeClient } from '@/lib/admin/orders';
import { eur, dt, num, pct } from '@/lib/admin/admin-stats';
import { liveVisitors, dailyStats, lastDays } from '@/lib/admin/analytics';

export const metadata = { title: 'Checkouts & carts' };

// Open = customer is in the payment form right now (session valid 24 h).
// Expired = session expired without payment (an abandoned checkout).
export default async function Checkouts({ searchParams }) {
  const sp = await searchParams;
  const tab = ['open', 'expired', 'complete'].includes(sp.t) ? sp.t : 'open';
  const stripe = await stripeClient();
  let sessions = [], error = '';
  if (stripe) {
    try {
      const since = Math.floor(Date.now() / 1000) - 7 * 86400;
      const r = await stripe.checkout.sessions.list({ limit: 100, status: tab, created: { gte: since }, expand: ['data.line_items'] });
      sessions = r.data;
    } catch (e) { error = e.message; }
  }
  const [live, days] = await Promise.all([liveVisitors(), dailyStats(lastDays(7))]);
  const inCheckout = live.filter((v) => (v.p || '').startsWith('/checkout')).length;
  const t = days.reduce((a, d) => ({ co: a.co + d.cou, atc: a.atc + d.atcu }), { co: 0, atc: 0 });
  const TABS = { open: 'Open now', expired: 'Abandoned (7 days)', complete: 'Completed (7 days)' };
  return (
    <>
      <div className="ad-top"><div><h1>Checkouts & carts</h1><p>Who is paying right now and who abandoned – straight from Stripe.</p></div></div>
      <div className="ad-kpis">
        <div className="ad-kpi ad-kpi--live"><div className="ad-kpi__label">On /checkout now</div><div className="ad-kpi__value"><span className="ad-dot" />{inCheckout}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Added to cart (7 d)</div><div className="ad-kpi__value">{num(t.atc)}</div><div className="ad-kpi__sub">visitors</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Started checkout (7 d)</div><div className="ad-kpi__value">{num(t.co)}</div><div className="ad-kpi__sub">{pct(t.co, t.atc)} of carts</div></div>
      </div>
      <div className="ad-card">
        <div className="ad-toolbar"><div className="ad-tabs">{Object.entries(TABS).map(([k, v]) => <Link key={k} href={`/admin/checkouts?t=${k}`} className={k === tab ? 'is-active' : ''}>{v}</Link>)}</div></div>
        {error && <p className="ad-error">{error}</p>}
        {!stripe && <p className="ad-alert">No Stripe key set – add one under “Stripe”.</p>}
        {sessions.length ? (
          <div className="ad-table-wrap"><table className="ad-table">
            <thead><tr><th>Started</th><th>Customer</th><th>Cart</th><th>Status</th><th className="num">Amount</th></tr></thead>
            <tbody>{sessions.map((s) => (
              <tr key={s.id}>
                <td className="ad-help">{dt(s.created)}</td>
                <td>{s.customer_details?.name || '–'}<div className="ad-help">{s.customer_details?.email || s.customer_email || 'Email not entered yet'}</div></td>
                <td>{(s.line_items?.data || []).map((li) => <div key={li.id} className="ad-help">{li.quantity} × {li.description}</div>)}</td>
                <td>{s.status === 'complete' ? (s.payment_status === 'paid' ? <span className="ad-badge ad-badge--good">paid</span> : <span className="ad-badge ad-badge--warn">Payment pending</span>) : s.status === 'open' ? <span className="ad-badge ad-badge--warn">in progress</span> : <span className="ad-badge ad-badge--bad">abandoned</span>}</td>
                <td className="num"><strong>{eur(s.amount_total)}</strong>{s.status === 'complete' && <div><Link href={`/admin/orders/${s.id}`} className="ad-help">Order →</Link></div>}</td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="ad-empty">{tab === 'open' ? 'Nobody is in the payment form right now.' : 'No entries.'}</p>}
        {tab === 'expired' && <p className="ad-help">Tip: you may only email customers after an abandoned checkout if they have consented to marketing emails.</p>}
      </div>
    </>
  );
}
