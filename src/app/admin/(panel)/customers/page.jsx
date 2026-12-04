import Link from 'next/link';
import { ordersSince, customersFrom, eur, dt, num } from '@/lib/admin/admin-stats';
import { redis, parse, asHash } from '@/lib/admin/redis';

export const metadata = { title: 'Customers' };

export default async function Customers({ searchParams }) {
  const sp = await searchParams;
  const tab = sp.t === 'newsletter' ? 'newsletter' : 'buyers';
  const q = String(sp.q || '').toLowerCase().trim();
  const orders = await ordersSince(3650);
  let customers = customersFrom(orders);
  const db = redis();
  const nl = db ? Object.values(asHash(await db.hgetall('newsletter'))).map((v) => parse(v)).filter(Boolean).sort((a, b) => b.confirmed - a.confirmed) : [];
  if (q) customers = customers.filter((c) => `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(q));
  const repeat = customers.filter((c) => c.orders > 1).length;
  return (
    <>
      <div className="ad-top"><div><h1>Customers</h1><p>Buyers from all orders and confirmed newsletter sign-ups.</p></div></div>
      <div className="ad-kpis">
        <div className="ad-kpi"><div className="ad-kpi__label">Customers</div><div className="ad-kpi__value">{num(customers.length)}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Repeat buyers</div><div className="ad-kpi__value">{num(repeat)}</div></div>
        <div className="ad-kpi"><div className="ad-kpi__label">Newsletter</div><div className="ad-kpi__value">{num(nl.length)}</div></div>
      </div>
      <div className="ad-card">
        <div className="ad-toolbar">
          <div className="ad-tabs"><Link href="/admin/customers" className={tab === 'buyers' ? 'is-active' : ''}>Buyers</Link><Link href="/admin/customers?t=newsletter" className={tab === 'newsletter' ? 'is-active' : ''}>Newsletter</Link></div>
          {tab === 'buyers' && <form style={{ marginLeft: 'auto' }}><input className="ad-input" name="q" defaultValue={q} placeholder="Name, email, city" /></form>}
        </div>
        {tab === 'buyers' ? (customers.length ? (
          <div className="ad-table-wrap"><table className="ad-table">
            <thead><tr><th>Customer</th><th>City</th><th className="num">Orders</th><th className="num">Revenue</th><th>First</th><th>Last order</th></tr></thead>
            <tbody>{customers.map((c) => (
              <tr key={c.email || c.ids[0]}>
                <td><strong>{c.name || '–'}</strong><div className="ad-help">{c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : ''}{c.phone ? ` · ${c.phone}` : ''}</div></td>
                <td>{c.city || '–'}</td>
                <td className="num">{c.orders}</td>
                <td className="num"><strong>{eur(c.spent)}</strong></td>
                <td className="ad-help">{dt(c.first)}</td>
                <td className="ad-help"><Link href={`/admin/orders/${c.ids[0]}`}>{dt(c.last)}</Link></td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="ad-empty">No customers yet.</p>) : (nl.length ? (
          <div className="ad-table-wrap"><table className="ad-table">
            <thead><tr><th>Email</th><th>Signed up</th><th>Confirmed</th></tr></thead>
            <tbody>{nl.map((n) => <tr key={n.email}><td>{n.email}</td><td className="ad-help">{dt(Math.floor(n.signedUp / 1000))}</td><td className="ad-help">{dt(Math.floor(n.confirmed / 1000))}</td></tr>)}</tbody>
          </table></div>
        ) : <p className="ad-empty">No confirmed sign-ups yet.</p>)}
      </div>
    </>
  );
}
