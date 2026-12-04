import base from '@/lib/admin/data/catalog.json';
import { apiGuard } from '@/lib/admin/auth';
import { readCatalogRaw, saveProductEdit, resetProductEdit, deleteCreatedProduct, setStock } from '@/lib/admin/catalog-store';
import { cleanProduct } from '@/lib/admin/product-input';

export async function PUT(req, { params }) {
  const denied = await apiGuard(); if (denied) return denied;
  const { handle } = await params;
  const b = await req.json().catch(() => ({}));
  const { out, variants, errors } = cleanProduct(b);
  if (errors.length) return Response.json({ error: errors.join(' ') }, { status: 400 });
  const orig = base.products.find((p) => p.handle === handle);
  const raw = await readCatalogRaw();
  try {
    if (orig) {
      const vEdits = {};
      for (const v of variants) {
        const o = orig.variants.find((x) => x.id === v.id);
        if (!o) continue;
        const e = {};
        for (const k of ['title', 'sku', 'price', 'available']) if (v[k] !== o[k]) e[k] = v[k];
        if (Object.keys(e).length) vEdits[v.id] = e;
      }
      await saveProductEdit(handle, { ...out, variants: vEdits });
    } else {
      const cur = raw.created[handle];
      if (!cur) return Response.json({ error: 'Product not found.' }, { status: 404 });
      await saveProductEdit(handle, { ...cur, ...out, handle, variants: variants.map((v, i) => ({ ...v, id: v.id || `${handle}-${i + 1}`, options: v.title === 'Default Title' ? [] : [v.title] })), options: variants.length > 1 ? ['Variante'] : [] });
    }
    for (const v of variants) if (v.id) {
      const had = raw.stock[v.id] != null;
      if (v.stock !== null || had) await setStock(v.id, v.stock);
    }
    return Response.json({ ok: true });
  } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}

export async function DELETE(req, { params }) {
  const denied = await apiGuard(); if (denied) return denied;
  const { handle } = await params;
  try {
    if (base.products.some((p) => p.handle === handle)) await resetProductEdit(handle);
    else await deleteCreatedProduct(handle);
    return Response.json({ ok: true });
  } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
