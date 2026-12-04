import base from '@/lib/admin/data/catalog.json';
import { apiGuard } from '@/lib/admin/auth';
import { readCatalogRaw, saveProductEdit, setStock } from '@/lib/admin/catalog-store';
import { cleanProduct } from '@/lib/admin/product-input';

export async function POST(req) {
  const denied = await apiGuard(); if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  const handle = String(b.handle || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 90);
  if (!handle) return Response.json({ error: 'URL name is missing.' }, { status: 400 });
  const raw = await readCatalogRaw();
  if (base.products.some((p) => p.handle === handle) || raw.created[handle]) return Response.json({ error: 'This URL name already exists.' }, { status: 400 });
  const { out, variants, errors } = cleanProduct(b);
  if (errors.length) return Response.json({ error: errors.join(' ') }, { status: 400 });
  const vs = variants.map((v, i) => ({ ...v, id: `${handle}-${i + 1}`, options: v.title === 'Default Title' ? [] : [v.title], image: null }));
  try {
    await saveProductEdit(handle, { ...out, handle, tags: [], options: vs.length > 1 ? ['Variante'] : [], variants: vs.map(({ stock, ...v }) => v) });
    for (const v of vs) if (v.stock !== null) await setStock(v.id, v.stock);
    return Response.json({ ok: true, handle });
  } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
