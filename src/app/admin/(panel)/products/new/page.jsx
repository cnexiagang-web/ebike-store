import Link from 'next/link';
import base from '@/lib/admin/data/catalog.json';
import ProductEditor from '@/components/admin/ProductEditor';

export const metadata = { title: 'New product' };

export default function NewProduct() {
  const empty = { handle: '', title: '', vendor: '', type: '', html: '', images: [], collections: [], bulky: false, hidden: true, options: [],
    variants: [{ id: '', title: 'Default Title', sku: '', price: 0, available: true, options: [] }] };
  return (
    <>
      <div className="ad-top"><div><p className="ad-help"><Link href="/admin/products">← Products</Link></p><h1>New product</h1><p>New products start hidden – review them first, then make them visible.</p></div></div>
      <ProductEditor product={empty} collections={base.collections.map((c) => ({ handle: c.handle, title: c.title }))} isNew create />
    </>
  );
}
