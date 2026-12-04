import { money, TIME_ZONE } from './config';
import { listOrders, syncOrders } from './orders';
import { dayKey, lastDays, dailyStats, uniqueOver } from './analytics';

export const eur = (c) => money(c); // formats in the shop currency (config.json)
export const num = (n) => new Intl.NumberFormat('en-GB').format(n || 0);
export const pct = (a, b) => (b ? `${((a / b) * 100).toFixed(1)}%` : '–');
export const dt = (s) => new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, dateStyle: 'medium', timeStyle: 'short' }).format(new Date(s * 1000));

export const isPaid = (o) => o.paymentStatus === 'paid' && o.status !== 'cancelled';
export const netTotal = (o) => Math.max(0, (o.total || 0) - (o.refunded || 0));

export async function ordersSince(days, { sync = true } = {}) {
  if (sync) { try { await syncOrders(); } catch (e) { console.error('sync failed', e.message); } }
  const from = Math.floor(Date.now() / 1000) - days * 86400;
  return listOrders({ from });
}

export function summarize(orders) {
  const paid = orders.filter(isPaid);
  const revenue = paid.reduce((s, o) => s + netTotal(o), 0);
  return { orders: paid.length, revenue, aov: paid.length ? Math.round(revenue / paid.length) : 0, items: paid.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0) };
}

export function revenueByDay(orders, days) {
  const map = Object.fromEntries(days.map((d) => [d, { revenue: 0, orders: 0 }]));
  for (const o of orders.filter(isPaid)) {
    const d = dayKey(new Date(o.created * 1000));
    if (map[d]) { map[d].revenue += netTotal(o); map[d].orders += 1; }
  }
  return days.map((d) => ({ day: d, ...map[d] }));
}

export function bestSellers(orders, limit = 20) {
  const map = {};
  for (const o of orders.filter(isPaid)) for (const i of o.items) {
    const k = i.handle || i.title;
    map[k] = map[k] || { key: k, handle: i.handle, title: i.title, qty: 0, revenue: 0, orders: 0 };
    map[k].qty += i.qty; map[k].revenue += i.amount; map[k].orders += 1;
  }
  return Object.values(map).sort((a, b) => b.revenue - a.revenue).slice(0, limit);
}

export function customersFrom(orders) {
  const map = {};
  for (const o of orders) {
    const k = (o.email || '').toLowerCase() || o.id;
    map[k] = map[k] || { email: o.email, name: o.name, phone: o.phone, city: o.address?.city || '', orders: 0, spent: 0, first: o.created, last: o.created, ids: [] };
    const c = map[k];
    if (isPaid(o)) { c.orders += 1; c.spent += netTotal(o); }
    c.first = Math.min(c.first, o.created); c.last = Math.max(c.last, o.created); c.ids.push(o.id);
    if (!c.name && o.name) c.name = o.name;
  }
  return Object.values(map).sort((a, b) => b.last - a.last);
}

export async function periodStats(nDays) {
  const days = lastDays(nDays);
  const [orders, traffic, uniques] = await Promise.all([ordersSince(nDays), dailyStats(days), uniqueOver(days)]);
  const sum = summarize(orders);
  const t = traffic.reduce((a, d) => ({ pv: a.pv + d.pv, atc: a.atc + d.atc, co: a.co + d.co, atcu: a.atcu + d.atcu, cou: a.cou + d.cou, ads: a.ads + d.ads }), { pv: 0, atc: 0, co: 0, atcu: 0, cou: 0, ads: 0 });
  return { days, orders, sum, traffic, totals: { ...t, uv: uniques }, byDay: revenueByDay(orders, days) };
}
