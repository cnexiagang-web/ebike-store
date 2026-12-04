import base from './data/catalog.json';
import { saleActive, salePrice } from './sale';
import MARKET from './data/market-prices.json';
import FIXED from './data/fixed-prices.json';

// The catalog = products in lib/admin/data/catalog.json + edits and new products
// saved in the admin panel (Redis). Call `await ensureCatalog()` at the top of every server
// page or route before using the sync helpers below.
let data = base;
let loadedVersion = -1;
let loadedSale = null;
let byHandle, variantIndex, skuIndex;
export let products, collections, allProducts;

// During the sale every variant gets price = sale price and compareAt = regular price.
// basePrice always keeps the regular price (used by the admin editor).
function applySale(d) {
  const on = saleActive();
  loadedSale = on;
  return {
    ...d,
    products: d.products.map((p) => ({
      ...p,
      variants: p.variants.map((v) => {
        // Optional reference prices by SKU (lib/admin/data/market-prices.json).
        const mk = (v.sku && MARKET[v.sku]) || MARKET[v.id];
        const basePrice = mk || (v.basePrice ?? v.price);
        const marketRef = Boolean(mk);
        // Fixed selling price (lib/admin/data/fixed-prices.json): same price with and without the sale. A struck price is only shown when it is
        // the manufacturer's UVP (note: 'uvp') or a market reference price, never as a 'previous price' (§11 PAngV: lowest price of the last 30 days).
        const fx = (v.sku && FIXED[v.sku]) || FIXED[v.id];
        if (fx) return { ...v, basePrice, marketRef, refNote: fx.note || null, price: fx.price, compareAt: (fx.note || marketRef) && basePrice > fx.price ? basePrice : null };
        return on ? { ...v, basePrice, marketRef, price: salePrice(basePrice, p.handle), compareAt: basePrice } : { ...v, basePrice, marketRef, price: basePrice, compareAt: null };
      }),
    })),
  };
}

function build(raw) {
  const d = applySale(raw);
  data = raw;
  allProducts = d.products;
  products = d.products.filter((p) => !p.hidden);
  collections = d.collections.map((c) => ({ ...c, products: c.products.filter((h) => d.products.some((p) => p.handle === h && !p.hidden)) }));
  byHandle = new Map(d.products.map((p) => [p.handle, p]));
  variantIndex = new Map();
  skuIndex = new Map();
  for (const p of d.products) for (const v of p.variants) {
    variantIndex.set(v.id, { product: p, variant: v });
    if (v.sku && !skuIndex.has(v.sku.toLowerCase())) skuIndex.set(v.sku.toLowerCase(), { product: p, variant: v });
  }
}
build(base);

export async function ensureCatalog() {
  const { loadCatalogData } = await import('./catalog-store');
  const res = await loadCatalogData();
  if (res && res.version !== loadedVersion) { build(res.data); loadedVersion = res.version; }
  else if (loadedSale !== saleActive()) build(data);
  return data;
}

export function getProduct(handle, { includeHidden = false } = {}) {
  const p = byHandle.get(handle) || null;
  return p && (includeHidden || !p.hidden) ? p : null;
}

export function getVariant(id) {
  const hit = variantIndex.get(String(id)) || null;
  return hit && !hit.product.hidden ? hit : null;
}

// Resolves a Merchant Center offer id (the feed's g:id: SKU, or variant id when there is no SKU).
export function getVariantByOfferId(offerId) {
  const key = String(offerId).trim();
  const shopify = key.match(/^shopify_[A-Z]{2}_\d+_(\d+)$/i); // old Shopify app offer ids
  const hit = variantIndex.get(key) || skuIndex.get(key.toLowerCase()) || (shopify && variantIndex.get(shopify[1])) || null;
  return hit && !hit.product.hidden ? hit : null;
}

export function getCollection(handle) {
  if (handle === 'all') {
    return { handle: 'all', title: 'All products', description: '', products: products.map((p) => p.handle) };
  }
  return collections.find((c) => c.handle === handle) || null;
}

export function collectionProducts(handle) {
  const c = getCollection(handle);
  return c ? c.products.map(getProduct).filter(Boolean) : [];
}

export function minPrice(p) {
  return Math.min(...p.variants.map((v) => v.price));
}

export function plainText(html, max = 5000) {
  return html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, max);
}

export function searchProducts(q) {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return products.filter((p) => {
    const hay = `${p.title} ${p.vendor} ${p.type} ${p.variants.map((v) => v.sku).join(' ')}`.toLowerCase();
    return terms.every((t) => hay.includes(t));
  });
}

// Short title used on cards and the product page heading.
export function cardTitle(title) {
  if (title.includes(' – ')) return title.split(' – ')[0];
  if (title.includes(' - ')) return title.split(' - ')[0];
  return title;
}

// Products for a homepage hero: the first products that have an image.
export function heroProducts(limit = 6) {
  return products.filter((p) => p.images[0]).slice(0, limit);
}
