import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getOrder, recordOrder, stripeClient } from '@/lib/admin/orders';
import { eur, dt, isPaid } from '@/lib/admin/admin-stats';
import OrderActions from '@/components/admin/OrderActions';

export const metadata = { title: 'Order' };

export default async function OrderPage({ params }) {
  const { id } = await params;
  let o = await getOrder(id);
  if (!o && /^cs_/.test(id)) {
    const stripe = await stripeClient();
    try { o = await recordOrder(stripe, await stripe.checkout.sessions.retrieve(id)); } catch {}
  }
  if (!o) notFound();
  const a = o.address || {};
  return (
    <>
      <div className="ad-top">
        <div>
          <p className="ad-help"><Link href="/admin/orders">← Orders</Link></p>
          <h1>Order #{o.number}</h1>
          <p>{dt(o.created)} · {isPaid(o) ? <span className="ad-badge ad-badge--good">paid</span> : <span className="ad-badge ad-badge--warn">{o.paymentStatus}</span>} {o.status === 'shipped' ? <span className="ad-badge ad-badge--dark">shipped</span> : o.status === 'cancelled' ? <span className="ad-badge ad-badge--bad">cancelled</span> : <span className="ad-badge ad-badge--warn">open</span>} {o.refunded ? <span className="ad-badge ad-badge--muted">{eur(o.refunded)} refunded</span> : null}</p>
        </div>
        <div className="ad-actions">
        </div>
      </div>
      <div className="ad-cols ad-cols--21">
        <div className="ad-grid">
          <div className="ad-card">
            <h2>Items</h2>
            <div className="ad-table-wrap"><table className="ad-table"><tbody>
              {o.items.map((i, n) => (
                <tr key={n}>
                  <td>{i.handle ? <Link href={`/admin/products/${i.handle}`}>{i.title}</Link> : i.title}{i.sku && <div className="ad-help">SKU {i.sku}</div>}</td>
                  <td className="num">{i.qty} × {eur(i.unit)}</td>
                  <td className="num"><strong>{eur(i.amount)}</strong></td>
                </tr>
              ))}
              <tr><td>Subtotal</td><td /><td className="num">{eur(o.subtotal)}</td></tr>
              <tr><td>Shipping</td><td /><td className="num">{eur(o.shipping)}</td></tr>
              <tr><td><strong>Total</strong> <span className="ad-help">incl. VAT</span></td><td /><td className="num"><strong>{eur(o.total)}</strong></td></tr>
            </tbody></table></div>
          </div>
          <OrderActions order={o} />
        </div>
        <div className="ad-grid">
          <div className="ad-card">
            <h2>Customer</h2>
            <dl className="ad-kv">
              <dt>Name</dt><dd>{o.name || '–'}</dd>
              <dt>Email</dt><dd>{o.email ? <a href={`mailto:${o.email}`}>{o.email}</a> : '–'}</dd>
              <dt>Phone</dt><dd>{o.phone ? <a href={`tel:${o.phone}`}>{o.phone}</a> : '–'}</dd>
            </dl>
          </div>
          <div className="ad-card">
            <h2>Shipping address</h2>
            <p style={{ margin: 0, fontWeight: 600 }}>{o.shipName || o.name}<br />{a.line1}{a.line2 ? <><br />{a.line2}</> : null}<br />{a.postal_code} {a.city}<br />{a.country}</p>
          </div>
          {(o.tracking || o.note) && (
            <div className="ad-card">
              <h2>Shipping & notes</h2>
              <dl className="ad-kv">
                {o.carrier && <><dt>Carrier</dt><dd>{o.carrier}</dd></>}
                {o.tracking && <><dt>Tracking no.</dt><dd>{o.tracking}</dd></>}
                {o.note && <><dt>Note</dt><dd>{o.note}</dd></>}
              </dl>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
