import Link from 'next/link';
import { notFound } from 'next/navigation';
import base from '@/lib/admin/data/catalog.json';
import { ensureCatalog, getProduct } from '@/lib/admin/catalog';
import * as catalog from '@/lib/admin/catalog';
import { readCatalogRaw } from '@/lib/admin/catalog-store';
import ProductEditor from '@/components/admin/ProductEditor';

export const metadata = { title: 'Edit product' };

export default async function EditProduct({ params }) {
  const { handle } = await params;
  await ensureCatalog();
  const p = getProduct(handle, { includeHidden: true });
  if (!p) notFound();
  const raw = await readCatalogRaw().catch(() => ({ edits: {}, created: {} }));
  const isNew = !base.products.some((x) => x.handle === handle);
  const cols = catalog.collections.length ? base.collections.map((c) => ({ handle: c.handle, title: c.title })) : [];
  const memberOf = p.collections && p.collections.length ? p.collections : base.collections.filter((c) => c.products.includes(handle)).map((c) => c.handle);
  return (
    <>
      <div className="ad-top">
        <div><p className="ad-help"><Link href="/admin/products">← Products</Link></p><h1>{p.title.slice(0, 70)}</h1><p>{isNew ? 'Created in admin' : raw.edits[handle] ? 'Edited (original from the catalog file)' : 'From the catalog file'}</p></div>
        <div className="ad-actions"><a className="ad-btn" href={`/products/${handle}`} target="_blank" rel="noreferrer">View in shop ↗</a></div>
      </div>
      <ProductEditor product={{ ...p, collections: memberOf }} collections={cols} isNew={isNew} edited={Boolean(raw.edits[handle])} />
    </>
  );
}
