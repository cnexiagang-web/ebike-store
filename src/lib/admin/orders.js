import { redis, parse } from './redis';
import { decrementStock } from './catalog-store';
import { getStripe } from './stripe-config';

// Orders live in Stripe (source of truth) and are mirrored in Redis for the admin panel:
//   orders            sorted set  sessionId -> created (unix seconds)
//   order:{id}        JSON        normalized order (+ fulfillment fields set in the admin)

export async function stripeClient() {
  return getStripe();
}

function shippingOf(s) {
  return s.collected_information?.shipping_details || s.shipping_details || null;
}

export async function normalizeOrder(stripe, session) {
  const { data: lines } = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100, expand: ['data.price.product'] });
  const ship = shippingOf(session);
  return {
    id: session.id,
    number: session.id.slice(-10).toUpperCase(),
    created: session.created,
    email: session.customer_details?.email || '',
    name: session.customer_details?.name || ship?.name || '',
    phone: session.customer_details?.phone || '',
    address: ship?.address || session.customer_details?.address || null,
    shipName: ship?.name || '',
    paymentStatus: session.payment_status,
    paymentIntent: typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id || null,
    currency: session.currency,
    subtotal: session.amount_subtotal || 0,
    shipping: session.shipping_cost?.amount_total ?? session.total_details?.amount_shipping ?? 0,
    total: session.amount_total || 0,
    shippingMethod: session.shipping_cost?.shipping_rate ? '' : '',
    items: lines.map((li) => {
      const md = (li.price && typeof li.price.product === 'object' && li.price.product.metadata) || {};
      return { title: li.description, qty: li.quantity, amount: li.amount_total, unit: li.price?.unit_amount || 0, handle: md.handle || '', variantId: md.variant_id || '', sku: md.sku || '' };
    }),
    status: 'open', // open | shipped | cancelled
    tracking: '', carrier: '', note: '', refunded: 0,
  };
}

export async function recordOrder(stripe, session) {
  const db = redis();
  if (!db || session.status !== 'complete') return null;
  const key = `order:${session.id}`;
  const existing = parse(await db.get(key));
  if (existing) {
    if (existing.paymentStatus !== session.payment_status) {
      existing.paymentStatus = session.payment_status;
      await db.set(key, JSON.stringify(existing));
    }
    return existing;
  }
  const order = await normalizeOrder(stripe, session);
  const created = await db.set(key, JSON.stringify(order), { nx: true });
  if (created) {
    await db.zadd('orders', { score: order.created, member: order.id });
    if (order.paymentStatus === 'paid') await decrementStock(order.items);
  }
  return order;
}

// Cash-on-delivery order (no online payment). Amounts in øre like Stripe orders.
export async function createCodOrder(order) {
  const db = redis();
  if (!db) throw new Error('Ordredatabasen er ikke tilkoblet.');
  const created = await db.set(`order:${order.id}`, JSON.stringify(order), { nx: true });
  if (!created) throw new Error('Ordren finnes allerede.');
  await db.zadd('orders', { score: order.created, member: order.id });
  await decrementStock(order.items);
  return order;
}

// Pulls completed checkouts from Stripe that are not in Redis yet.
export async function syncOrders({ max = 300, force = false } = {}) {
  const db = redis();
  const stripe = await stripeClient();
  if (!db || !stripe) return { synced: 0 };
  if (!force && (await db.get('orders:lastsync'))) return { synced: 0, skipped: true };
  await db.set('orders:lastsync', '1', { ex: 60 });
  let synced = 0, seen = 0, starting_after;
  while (seen < max) {
    const page = await stripe.checkout.sessions.list({ limit: 100, status: 'complete', ...(starting_after ? { starting_after } : {}) });
    for (const s of page.data) {
      seen++;
      const exists = await db.exists(`order:${s.id}`);
      if (!exists) { await recordOrder(stripe, s); synced++; }
      else if (s.payment_status === 'paid') {
        const o = parse(await db.get(`order:${s.id}`));
        if (o && o.paymentStatus !== 'paid') { o.paymentStatus = 'paid'; await db.set(`order:${s.id}`, JSON.stringify(o)); }
      }
    }
    if (!page.has_more || !page.data.length) break;
    starting_after = page.data[page.data.length - 1].id;
  }
  return { synced };
}

export async function listOrders({ from = 0, to = '+inf', limit = 1000 } = {}) {
  const db = redis();
  if (!db) return [];
  const ids = await db.zrange('orders', to, from, { byScore: true, rev: true, offset: 0, count: limit });
  if (!ids.length) return [];
  const raw = await db.mget(...ids.map((id) => `order:${id}`));
  return raw.map((r) => parse(r)).filter(Boolean);
}

export async function getOrder(id) {
  const db = redis();
  return db ? parse(await db.get(`order:${id}`)) : null;
}

export async function updateOrder(id, patch) {
  const db = redis();
  const o = await getOrder(id);
  if (!o) throw new Error('Order not found.');
  const next = { ...o, ...patch, updated: Math.floor(Date.now() / 1000) };
  await db.set(`order:${id}`, JSON.stringify(next));
  return next;
}
