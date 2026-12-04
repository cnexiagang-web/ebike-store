import { unstable_cache, revalidateTag, revalidatePath } from 'next/cache';
import base from './data/catalog.json';
import { redis, parse, asHash } from './redis';

// Redis layout:
//   catalog:edits   hash  handle -> partial product JSON (overrides for imported products)
//   catalog:new     hash  handle -> full product JSON (products created in the admin)
//   catalog:stock   hash  variantId -> quantity (only for variants with stock tracking)
//   catalog:version string, bumped on every save

export function mergeCatalog(edits, created, stock) {
  const products = base.products.map((p) => applyEdit(p, edits[p.handle]));
  for (const p of Object.values(created)) products.push(applyEdit(p, null));
  for (const p of products) for (const v of p.variants) {
    if (stock[v.id] != null) { v.stock = Number(stock[v.id]); if (v.stock <= 0 && !v.allowBackorder) v.available = false; }
  }
  // collection membership: base membership adjusted by product edits
  const cols = base.collections.map((c) => ({ ...c, products: [...c.products] }));
  for (const p of products) {
    if (!p.collections) continue;
    for (const c of cols) {
      const has = c.products.includes(p.handle);
      const want = p.collections.includes(c.handle);
      if (want && !has) c.products.push(p.handle);
      if (!want && has) c.products = c.products.filter((h) => h !== p.handle);
    }
  }
  return { products, collections: cols };
}

function applyEdit(p, e) {
  const out = { ...p, variants: p.variants.map((v) => ({ ...v })) };
  if (!e) return out;
  for (const k of ['title', 'vendor', 'type', 'html', 'images', 'collections', 'bulky', 'hidden', 'tags', 'seoTitle', 'seoDescription', 'gtin']) {
    if (e[k] !== undefined) out[k] = e[k];
  }
  if (e.variants) {
    for (const v of out.variants) {
      const ve = e.variants[v.id];
      if (ve) Object.assign(v, ve);
    }
  }
  return out;
}

async function readRaw() {
  const db = redis();
  if (!db) return { version: 0, edits: {}, created: {}, stock: {} };
  const [version, edits, created, stock] = await Promise.all([
    db.get('catalog:version'), db.hgetall('catalog:edits'), db.hgetall('catalog:new'), db.hgetall('catalog:stock'),
  ]);
  const map = (h) => Object.fromEntries(Object.entries(asHash(h)).map(([k, v]) => [k, parse(v, null)]).filter(([, v]) => v));
  return { version: Number(version || 0), edits: map(edits), created: map(created), stock: asHash(stock) };
}

const cachedRaw = unstable_cache(readRaw, ['catalog-raw-v1'], { tags: ['catalog'], revalidate: 300 });

export async function loadCatalogData() {
  let raw;
  try { raw = await cachedRaw(); } catch (e) { console.error('catalog load failed', e.message); return null; }
  if (!raw.version && !Object.keys(raw.edits).length && !Object.keys(raw.created).length && !Object.keys(raw.stock).length) return { version: 0, data: base };
  return { version: raw.version, data: mergeCatalog(raw.edits, raw.created, raw.stock) };
}

export async function readCatalogRaw() { return readRaw(); }

async function bump() {
  const db = redis();
  await db.incr('catalog:version');
  revalidateTag('catalog', { expire: 0 });
  revalidatePath('/', 'layout');
}

export async function saveProductEdit(handle, edit) {
  const db = redis();
  if (!db) throw new Error('Keine Datenbank verbunden.');
  const isBase = base.products.some((p) => p.handle === handle);
  if (isBase) await db.hset('catalog:edits', { [handle]: JSON.stringify(edit) });
  else await db.hset('catalog:new', { [handle]: JSON.stringify(edit) });
  await bump();
}

export async function deleteCreatedProduct(handle) {
  const db = redis();
  await db.hdel('catalog:new', handle);
  await bump();
}

export async function resetProductEdit(handle) {
  const db = redis();
  await db.hdel('catalog:edits', handle);
  await bump();
}

export async function setStock(variantId, qty) {
  const db = redis();
  if (qty === null || qty === '' || qty === undefined) await db.hdel('catalog:stock', variantId);
  else await db.hset('catalog:stock', { [variantId]: String(Math.max(0, parseInt(qty, 10) || 0)) });
  await bump();
}

// Called once per paid order: lowers tracked stock.
export async function decrementStock(items) {
  const db = redis();
  if (!db) return;
  const tracked = asHash(await db.hgetall('catalog:stock'));
  let changed = false;
  for (const it of items) {
    if (tracked && tracked[it.variantId] != null) { await db.hincrby('catalog:stock', it.variantId, -it.qty); changed = true; }
  }
  if (changed) await bump();
}
