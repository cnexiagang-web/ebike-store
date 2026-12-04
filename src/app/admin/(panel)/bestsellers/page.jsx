import Link from 'next/link';
import { ordersSince, bestSellers, eur, num } from '@/lib/admin/admin-stats';
import { lastDays, topOver } from '@/lib/admin/analytics';
import { ensureCatalog, getProduct } from '@/lib/admin/catalog';

export const metadata = { title: 'Bestsellers' };
const RANGES = { 7: '7 days', 30: '30 days', 90: '90 days', 365: '12 months' };

export default async function Best({ searchParams }) {
  const sp = await searchParams;
  const n = RANGES[sp.r] ? Number(sp.r) : 30;
  await ensureCatalog();
  const [orders, atc, views] = await Promise.all([ordersSince(n), topOver(lastDays(Math.min(n, 120)), 'atcp', 20), topOver(lastDays(Math.min(n, 120)), 'pages', 60)]);
  const best = bestSellers(orders, 50);
  const productViews = views.filter(([p]) => p.startsWith('/products/')).slice(0, 20);
  const img = (h) => getProduct(h, { includeHidden: true })?.images?.[0];
  return (
    <>
      <div className="ad-top">
        <div><h1>Bestsellers</h1><p>What sells, what gets added to cart and what gets viewed.</p></div>
        <div className="ad-tabs">{Object.entries(RANGES).map(([k, v]) => <Link key={k} href={`/admin/bestsellers?r=${k}`} className={Number(k) === n ? 'is-active' : ''}>{v}</Link>)}</div>
      </div>
      <div className="ad-grid">
        <div className="ad-card">
          <h2>Top sellers (by revenue)</h2>
          {best.length ? (
            <div className="ad-table-wrap"><table className="ad-table">
              <thead><tr><th>#</th><th></th><th>Product</th><th className="num">Units</th><th className="num">Orders</th><th className="num">Revenue</th></tr></thead>
              <tbody>{best.map((b, i) => (
                <tr key={b.key}><td>{i + 1}</td><td>{img(b.handle) && <img className="ad-thumb" src={img(b.handle)} alt="" />}</td>
                  <td>{b.handle ? <Link href={`/admin/products/${b.handle}`}>{b.title}</Link> : b.title}</td>
                  <td className="num">{num(b.qty)}</td><td className="num">{num(b.orders)}</td><td className="num"><strong>{eur(b.revenue)}</strong></td></tr>
              ))}</tbody>
            </table></div>
          ) : <p className="ad-empty">No sales in this period yet.</p>}
        </div>
        <div className="ad-cols">
          <div className="ad-card">
            <h2>Most added to cart</h2>
            {atc.length ? <ul className="ad-list">{atc.map(([h, v]) => <li key={h}><span className="ad-lbl"><Link href={`/admin/products/${h}`}>{getProduct(h, { includeHidden: true })?.title || h}</Link></span><strong>{num(v)}</strong></li>)}</ul> : <p className="ad-empty">No data yet.</p>}
          </div>
          <div className="ad-card">
            <h2>Most viewed products</h2>
            {productViews.length ? <ul className="ad-list">{productViews.map(([p, v]) => { const h = p.replace('/products/', ''); return <li key={p}><span className="ad-lbl"><Link href={`/admin/products/${h}`}>{getProduct(h, { includeHidden: true })?.title || h}</Link></span><strong>{num(v)}</strong></li>; })}</ul> : <p className="ad-empty">No data yet.</p>}
          </div>
        </div>
      </div>
    </>
  );
}
