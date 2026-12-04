import Link from 'next/link';
import { ensureCatalog, minPrice } from '@/lib/admin/catalog';
import * as catalog from '@/lib/admin/catalog';
import { readCatalogRaw } from '@/lib/admin/catalog-store';
import { ordersSince, bestSellers, eur, num } from '@/lib/admin/admin-stats';

export const metadata = { title: 'Products' };
const PER = 50;

export default async function Products({ searchParams }) {
  const sp = await searchParams;
  await ensureCatalog();
  const raw = await readCatalogRaw().catch(() => ({ edits: {}, created: {}, stock: {} }));
  const q = String(sp.q || '').toLowerCase().trim();
  const col = String(sp.c || '');
  const f = String(sp.f || '');
  const sales = Object.fromEntries(bestSellers(await ordersSince(90, { sync: false }), 1000).map((b) => [b.handle, b]));
  let list = catalog.allProducts;
  if (q) list = list.filter((p) => `${p.title} ${p.vendor} ${p.variants.map((v) => v.sku).join(' ')}`.toLowerCase().includes(q));
  if (col) list = list.filter((p) => (catalog.collections.find((c) => c.handle === col)?.products || []).includes(p.handle) || (p.collections || []).includes(col));
  if (f === 'hidden') list = list.filter((p) => p.hidden);
  if (f === 'soldout') list = list.filter((p) => !p.variants.some((v) => v.available));
  if (f === 'edited') list = list.filter((p) => raw.edits[p.handle] || raw.created[p.handle]);
  const page = Math.max(1, parseInt(sp.p, 10) || 1);
  const pages = Math.max(1, Math.ceil(list.length / PER));
  const shown = list.slice((page - 1) * PER, page * PER);
  const qs = (patch) => { const u = new URLSearchParams({ ...(q && { q }), ...(col && { c: col }), ...(f && { f }), ...patch }); return `/admin/products?${u}`; };
  return (
    <>
      <div className="ad-top">
        <div><h1>Products</h1><p>{num(catalog.allProducts.length)} products · Changes go live instantly in the shop and the Google feed.</p></div>
        <div className="ad-actions"><Link className="ad-btn ad-btn--primary" href="/admin/products/new">+ New product</Link></div>
      </div>
      <div className="ad-card">
        <form className="ad-toolbar">
          <input className="ad-input" name="q" defaultValue={q} placeholder="Search: title, brand, SKU" />
          <select className="ad-input" name="c" defaultValue={col}><option value="">All categories</option>{catalog.collections.map((c) => <option key={c.handle} value={c.handle}>{c.title}</option>)}</select>
          <select className="ad-input" name="f" defaultValue={f}><option value="">All</option><option value="hidden">Hidden</option><option value="soldout">Sold out</option><option value="edited">Edited / new</option></select>
          <button className="ad-btn">Filter</button>
        </form>
        <div className="ad-table-wrap"><table className="ad-table">
          <thead><tr><th></th><th>Product</th><th>Brand</th><th className="num">Price</th><th>Status</th><th className="num">Sold (90 days)</th></tr></thead>
          <tbody>{shown.map((p) => {
            const avail = p.variants.some((v) => v.available);
            const stock = p.variants.map((v) => v.stock).filter((s) => s != null);
            return (
              <tr key={p.handle}>
                <td>{p.images[0] && <img className="ad-thumb" src={p.images[0]} alt="" />}</td>
                <td><Link href={`/admin/products/${p.handle}`}>{p.title.slice(0, 80)}</Link><div className="ad-help">{p.variants.length > 1 ? `${p.variants.length} variants · ` : ''}{p.variants[0].sku}</div></td>
                <td>{p.vendor}</td>
                <td className="num">{eur(minPrice(p))}</td>
                <td>
                  {p.hidden ? <span className="ad-badge ad-badge--muted">hidden</span> : avail ? <span className="ad-badge ad-badge--good">active</span> : <span className="ad-badge ad-badge--bad">sold out</span>}
                  {stock.length > 0 && <span className="ad-help"> · Stock {stock.reduce((a, b) => a + b, 0)}</span>}
                  {raw.created[p.handle] && <span className="ad-badge ad-badge--dark" style={{ marginLeft: 4 }}>new</span>}
                  {raw.edits[p.handle] && <span className="ad-badge ad-badge--warn" style={{ marginLeft: 4 }}>edited</span>}
                </td>
                <td className="num">{sales[p.handle] ? <>{num(sales[p.handle].qty)} · {eur(sales[p.handle].revenue)}</> : '–'}</td>
              </tr>
            );
          })}</tbody>
        </table></div>
        {pages > 1 && <div className="ad-toolbar" style={{ marginTop: 12 }}>{page > 1 && <Link className="ad-btn ad-btn--sm" href={qs({ p: page - 1 })}>‹ Previous</Link>}<span className="ad-help">Page {page} of {pages}</span>{page < pages && <Link className="ad-btn ad-btn--sm" href={qs({ p: page + 1 })}>Next ›</Link>}</div>}
      </div>
    </>
  );
}
