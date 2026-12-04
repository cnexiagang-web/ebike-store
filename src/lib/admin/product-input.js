// Validates product data coming from the admin editor.
export function cleanProduct(b, { existing } = {}) {
  const errors = [];
  const title = String(b.title || '').trim().slice(0, 250);
  if (!title) errors.push('Title is missing.');
  const images = (Array.isArray(b.images) ? b.images : []).map((s) => String(s).trim()).filter((s) => /^(https:\/\/|\/)/.test(s)).slice(0, 20);
  const variants = (Array.isArray(b.variants) ? b.variants : []).slice(0, 50).map((v, i) => {
    const price = Math.round(Number(v.price));
    if (!(price > 0 && price < 10000000)) errors.push(`Price for variant ${i + 1} is invalid.`);
    return { id: String(v.id || ''), title: String(v.title || 'Default Title').slice(0, 100), sku: String(v.sku || '').slice(0, 64), price, available: !!v.available, stock: v.stock === null || v.stock === undefined || v.stock === '' ? null : Math.max(0, parseInt(v.stock, 10) || 0) };
  });
  if (!variants.length) errors.push('At least one variant is required.');
  const out = {
    title, vendor: String(b.vendor || '').slice(0, 100), type: String(b.type || '').slice(0, 100), html: String(b.html || '').slice(0, 100000),
    images, collections: (Array.isArray(b.collections) ? b.collections : []).map(String).slice(0, 30),
    bulky: !!b.bulky, hidden: !!b.hidden, gtin: String(b.gtin || '').replace(/[^0-9]/g, '').slice(0, 14),
    seoTitle: String(b.seoTitle || '').slice(0, 120), seoDescription: String(b.seoDescription || '').slice(0, 320),
  };
  return { out, variants, errors };
}
