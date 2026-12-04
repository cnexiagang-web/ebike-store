'use client';
import { CURRENCY_SYMBOL, CONFIG } from '@/lib/admin/config';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const slug = (s) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);

export default function ProductEditor({ product, collections, isNew, create = false, edited = false }) {
  const router = useRouter();
  const [p, setP] = useState(() => ({
    ...product,
    variants: product.variants.map((v) => ({ ...v, priceEur: ((v.basePrice ?? v.price) / 100).toFixed(2), stockStr: v.stock == null ? '' : String(v.stock) })),
  }));
  const [imgUrl, setImgUrl] = useState('');
  const [msg, setMsg] = useState({ ok: '', err: '' });
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const setV = (i, k, v) => setP((x) => ({ ...x, variants: x.variants.map((vv, n) => (n === i ? { ...vv, [k]: v } : vv)) }));

  async function save() {
    setBusy(true); setMsg({ ok: '', err: '' });
    const payload = {
      handle: create ? slug(p.handle || p.title) : p.handle,
      title: p.title, vendor: p.vendor, type: p.type, html: p.html, images: p.images, collections: p.collections,
      bulky: !!p.bulky, hidden: !!p.hidden, gtin: p.gtin || '', seoTitle: p.seoTitle || '', seoDescription: p.seoDescription || '',
      variants: p.variants.map((v) => ({ id: v.id, title: v.title, sku: v.sku, price: Math.round(Number(String(v.priceEur).replace(',', '.')) * 100), available: !!v.available, stock: v.stockStr === '' ? null : Number(v.stockStr) })),
    };
    const r = await fetch(create ? '/api/admin/products' : `/api/admin/products/${p.handle}`, { method: create ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setMsg({ ok: '', err: j.error || 'Error while saving.' }); return; }
    setMsg({ ok: 'Saved – updated in the shop and Google feed.', err: '' });
    if (create) router.push(`/admin/products/${j.handle}`); else router.refresh();
  }
  async function remove() {
    const text = isNew ? 'Permanently delete this product?' : 'Discard all changes and restore the original from the catalog file?';
    if (!window.confirm(text)) return;
    setBusy(true);
    const r = await fetch(`/api/admin/products/${p.handle}`, { method: 'DELETE' });
    setBusy(false);
    if (r.ok) { if (isNew) router.push('/admin/products'); else { router.refresh(); window.location.reload(); } }
  }

  return (
    <div className="ad-cols ad-cols--21">
      <div className="ad-grid">
        <div className="ad-card ad-form">
          <label>Title<input value={p.title} onChange={(e) => set('title', e.target.value)} required /></label>
          {create && <label>URL name (handle)<input value={p.handle} onChange={(e) => set('handle', e.target.value)} placeholder={slug(p.title) || 'generated from the title'} /><span className="ad-help">{CONFIG.siteUrl.replace(/^https?:\/\//, '')}/products/{slug(p.handle || p.title) || '…'}</span></label>}
          <div className="ad-row">
            <label>Brand<input value={p.vendor} onChange={(e) => set('vendor', e.target.value)} /></label>
            <label>Product type<input value={p.type || ''} onChange={(e) => set('type', e.target.value)} /></label>
            <label>GTIN / EAN<input value={p.gtin || ''} onChange={(e) => set('gtin', e.target.value)} placeholder="optional, for Google" /></label>
          </div>
          <label>Description (HTML)<textarea value={p.html} onChange={(e) => set('html', e.target.value)} style={{ minHeight: 240, fontFamily: 'ui-monospace,monospace', fontSize: 12 }} /></label>
        </div>
        <div className="ad-card">
          <h2>Images</h2>
          <div className="ad-images">
            {p.images.map((src, i) => (
              <figure key={src + i}>
                <img src={src} alt="" />
                <button type="button" onClick={() => set('images', p.images.filter((_, n) => n !== i))} aria-label="Remove">×</button>
                {i > 0 && <button type="button" style={{ left: -6, right: 'auto', background: '#c8102e' }} onClick={() => { const a = [...p.images]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; set('images', a); }} aria-label="Move forward">‹</button>}
              </figure>
            ))}
          </div>
          <div className="ad-toolbar" style={{ marginTop: 10 }}>
            <input className="ad-input" value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} placeholder="Image URL (https://… or /images/products/…)" style={{ flex: 1 }} />
            <button type="button" className="ad-btn" onClick={() => { if (imgUrl.trim()) { set('images', [...p.images, imgUrl.trim()]); setImgUrl(''); } }}>Add</button>
          </div>
          <p className="ad-help">The first image is the main image in the shop and on Google.</p>
        </div>
        <div className="ad-card">
          <h2>Price & variants</h2>
          <div className="ad-table-wrap"><table className="ad-table ad-variants">
            <thead><tr><th>Variant</th><th>SKU</th><th>Price ({CURRENCY_SYMBOL}, incl. VAT)</th><th>Stock</th><th>Available</th></tr></thead>
            <tbody>{p.variants.map((v, i) => (
              <tr key={v.id || i}>
                <td><input className="ad-input" value={v.title === 'Default Title' ? '' : v.title} placeholder={p.variants.length > 1 ? 'e.g. Blue' : 'Default'} onChange={(e) => setV(i, 'title', e.target.value || 'Default Title')} /></td>
                <td><input className="ad-input" value={v.sku} onChange={(e) => setV(i, 'sku', e.target.value)} /></td>
                <td><input className="ad-input" inputMode="decimal" value={v.priceEur} onChange={(e) => setV(i, 'priceEur', e.target.value)} /></td>
                <td><input className="ad-input" inputMode="numeric" value={v.stockStr} placeholder="not tracked" onChange={(e) => setV(i, 'stockStr', e.target.value.replace(/[^0-9]/g, ''))} /></td>
                <td><input type="checkbox" checked={!!v.available} onChange={(e) => setV(i, 'available', e.target.checked)} /></td>
              </tr>
            ))}</tbody>
          </table></div>
          {create && <button type="button" className="ad-btn ad-btn--sm" style={{ marginTop: 8 }} onClick={() => set('variants', [...p.variants, { id: '', title: '', sku: '', priceEur: p.variants[0].priceEur, available: true, stockStr: '' }])}>+ Variant</button>}
          <p className="ad-help">Leave stock empty = unlimited. With stock set, the product sells out automatically at 0 and is counted down after every paid order.</p>
        </div>
      </div>
      <div className="ad-grid">
        <div className="ad-card ad-form">
          <h2>Visibility</h2>
          <label className="ad-check"><input type="checkbox" checked={!p.hidden} onChange={(e) => set('hidden', !e.target.checked)} /> Visible in shop & Google feed</label>
          <label className="ad-check"><input type="checkbox" checked={!!p.bulky} onChange={(e) => set('bulky', e.target.checked)} /> Large appliance (freight shipping)</label>
        </div>
        <div className="ad-card ad-form">
          <h2>Categories</h2>
          {collections.map((c) => (
            <label key={c.handle} className="ad-check"><input type="checkbox" checked={(p.collections || []).includes(c.handle)} onChange={(e) => set('collections', e.target.checked ? [...(p.collections || []), c.handle] : (p.collections || []).filter((x) => x !== c.handle))} /> {c.title}</label>
          ))}
        </div>
        <div className="ad-card ad-form">
          <h2>Google & SEO</h2>
          <label>SEO title<input value={p.seoTitle || ''} onChange={(e) => set('seoTitle', e.target.value)} placeholder="Default: product title" /></label>
          <label>SEO description<textarea value={p.seoDescription || ''} onChange={(e) => set('seoDescription', e.target.value)} style={{ minHeight: 70 }} placeholder="Default: start of the description" /></label>
        </div>
        <div className="ad-sticky-save">
          <button className="ad-btn ad-btn--primary" disabled={busy || !p.title} onClick={save}>{busy ? 'Saving …' : create ? 'Create product' : 'Save'}</button>
          {!create && (isNew || edited) && <button className="ad-btn ad-btn--danger" disabled={busy} onClick={remove}>{isNew ? 'Delete' : 'Restore original'}</button>}
        </div>
        {msg.ok && <p className="ad-ok">{msg.ok}</p>}
        {msg.err && <p className="ad-error">{msg.err}</p>}
      </div>
    </div>
  );
}
