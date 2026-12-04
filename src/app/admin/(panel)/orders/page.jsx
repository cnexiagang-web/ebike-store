import Link from 'next/link';
import { ordersSince, eur, dt, isPaid, num } from '@/lib/admin/admin-stats';
import SyncButton from '@/components/admin/SyncButton';
import OrdersTable from '@/components/admin/OrdersTable';

export const metadata = { title: 'Orders' };

const STATUS = { all: 'All', open: 'Open', shipped: 'Shipped', cancelled: 'Cancelled', unpaid: 'Unpaid' };

async function OrdersInner({ searchParams }) {
  const sp = await searchParams;
  const st = STATUS[sp.s] ? sp.s : 'all';
  const q = String(sp.q || '').toLowerCase().trim();
  let orders = await ordersSince(3650);
  const counts = { all: orders.length, open: 0, shipped: 0, cancelled: 0, unpaid: 0 };
  for (const o of orders) { if (!isPaid(o) && o.status !== 'cancelled') counts.unpaid++; else counts[o.status] = (counts[o.status] || 0) + 1; }
  if (st === 'unpaid') orders = orders.filter((o) => !isPaid(o) && o.status !== 'cancelled');
  else if (st !== 'all') orders = orders.filter((o) => o.status === st && (st === 'cancelled' || isPaid(o)));
  if (q) orders = orders.filter((o) => `${o.number} ${o.email} ${o.name} ${o.items.map((i) => i.title).join(' ')}`.toLowerCase().includes(q));
  return (
    <>
      <div className="ad-top">
        <div><h1>Orders</h1><p>All orders from Stripe Checkout.</p></div>
        <div className="ad-actions"><SyncButton /></div>
      </div>
      <div className="ad-card">
        <div className="ad-toolbar">
          <div className="ad-tabs">{Object.entries(STATUS).map(([k, v]) => <Link key={k} href={`/admin/orders?s=${k}${q ? `&q=${encodeURIComponent(q)}` : ''}`} className={k === st ? 'is-active' : ''}>{v} ({num(counts[k] || 0)})</Link>)}</div>
          <form style={{ marginLeft: 'auto' }}><input className="ad-input" name="q" defaultValue={q} placeholder="Search: no., name, email, product" /><input type="hidden" name="s" value={st} /></form>
        </div>
        {orders.length ? (
          <OrdersTable orders={orders.map((o) => ({
            id: o.id, number: o.number, date: dt(o.created), name: o.name, email: o.email,
            qty: o.items.reduce((s, i) => s + i.qty, 0),
            title: `${o.items[0]?.title?.slice(0, 40) || ''}${o.items.length > 1 ? ` +${o.items.length - 1}` : ''}`,
            pay: o.refunded ? 'refunded' : isPaid(o) ? 'paid' : (o.paymentStatus === 'unpaid' ? 'pending' : o.paymentStatus),
            status: o.status, total: eur(o.total),
          }))} />
        ) : <p className="ad-empty">No orders found.</p>}
      </div>
    </>
  );
}

// Shows the real error instead of the generic "Admin could not be loaded" page.
export default async function Orders(props) {
  try { return await OrdersInner(props); }
  catch (e) {
    if (e?.digest?.startsWith?.('NEXT_')) throw e;
    console.error('admin page failed', e);
    return <div className="ad-card"><p className="ad-error">This page could not be loaded: {String(e?.message || e)}</p><pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{String(e?.stack || '').split('\n').slice(0, 8).join('\n')}</pre><p className="ad-help">Reload the page to try again.</p></div>;
  }
}
