import { money } from '@/lib/admin/config';
import { apiGuard } from '@/lib/admin/auth';
import { getOrder, updateOrder, stripeClient } from '@/lib/admin/orders';
import { sendShippedEmail } from '@/lib/admin/ship-email';

export async function PATCH(req, { params }) {
  const denied = await apiGuard(); if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const patch = {};
  for (const k of ['status', 'carrier', 'tracking', 'note']) if (body[k] !== undefined) patch[k] = String(body[k]).slice(0, 1000);
  if (patch.status && !['open', 'shipped', 'cancelled'].includes(patch.status)) return Response.json({ error: 'Invalid status.' }, { status: 400 });
  try {
    const before = await getOrder(id);
    if (patch.status === 'shipped' && before?.status !== 'shipped') patch.shippedAt = Math.floor(Date.now() / 1000);
    const o = await updateOrder(id, patch);
    let message = 'Saved.';
    if (body.notify && patch.status === 'shipped' && o.email) {
      try {
        await sendShippedEmail(o);
        message = `Saved. Shipping email sent to ${o.email}.`;
      } catch (e) { message = `Saved, but the email failed: ${e.message}`; }
    }
    return Response.json({ ok: true, message });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}

export async function POST(req, { params }) {
  const denied = await apiGuard(); if (denied) return denied;
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  if (body.action !== 'refund') return Response.json({ error: 'Unknown action.' }, { status: 400 });
  const o = await getOrder(id);
  if (!o?.paymentIntent) return Response.json({ error: 'No payment found.' }, { status: 400 });
  const amount = Math.round(Number(body.amount) || 0);
  const left = o.total - (o.refunded || 0);
  if (amount < 1 || amount > left) return Response.json({ error: `Amount must be between ${money(1)} and ${money(left)}.` }, { status: 400 });
  try {
    const stripe = await stripeClient();
    const r = await stripe.refunds.create({ payment_intent: o.paymentIntent, amount, reason: 'requested_by_customer' }, { idempotencyKey: `refund-${o.id}-${o.refunded || 0}-${amount}` });
    await updateOrder(id, { refunded: (o.refunded || 0) + amount, lastRefund: r.id });
    return Response.json({ ok: true, message: `${money(amount)} refunded (Stripe: ${r.status}).` });
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}
