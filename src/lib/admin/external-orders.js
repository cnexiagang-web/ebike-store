import { redis } from './redis';
import { decrementStock } from './catalog-store';

// For shops whose checkout does NOT use Stripe Checkout Sessions (PaymentIntents, PayPal, cash on delivery …).
// Call saveExternalOrder() once when an order is placed (e.g. in your payment webhook or order API route)
// and the order appears in /admin/orders, Customers, Bestsellers and the Overview.
// Stripe Checkout shops don't need this: the panel pulls those orders itself (Orders → "Sync with Stripe").
//
// Amounts are in cents (minor units). Required: id, email, total, items.
export async function saveExternalOrder(input) {
  const db = redis();
  if (!db) throw new Error('No database connected.');
  const id = String(input.id || '').trim();
  if (!id) throw new Error('Order id is required.');
  const created = input.created || Math.floor(Date.now() / 1000);
  const order = {
    id,
    number: input.number || id.slice(-10).toUpperCase(),
    created,
    email: input.email || '',
    name: input.name || '',
    phone: input.phone || '',
    // address: { line1, line2, postal_code, city, state, country } (country = 2-letter code)
    address: input.address || null,
    shipName: input.shipName || input.name || '',
    paymentStatus: input.paymentStatus || 'paid', // 'paid' | 'unpaid'
    paymentIntent: input.paymentIntent || null, // Stripe PaymentIntent id → enables refunds from the panel
    paymentMethod: input.paymentMethod || '',
    currency: (input.currency || 'eur').toLowerCase(),
    subtotal: input.subtotal ?? input.items.reduce((s, i) => s + (i.amount || 0), 0),
    shipping: input.shipping || 0,
    total: input.total,
    shippingMethod: input.shippingMethod || '',
    // items: [{ title, qty, amount (line total), unit, handle, variantId, sku }]
    items: (input.items || []).map((i) => ({ title: i.title, qty: i.qty || 1, amount: i.amount || 0, unit: i.unit || 0, handle: i.handle || '', variantId: String(i.variantId || ''), sku: i.sku || '' })),
    status: 'open', tracking: '', carrier: '', note: '', refunded: 0,
  };
  const isNew = await db.set(`order:${id}`, JSON.stringify(order), { nx: true });
  if (isNew) {
    await db.zadd('orders', { score: created, member: id });
    if (order.paymentStatus === 'paid') await decrementStock(order.items);
  }
  return order;
}
