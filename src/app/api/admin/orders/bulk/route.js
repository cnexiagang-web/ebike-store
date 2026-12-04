import { apiGuard } from '@/lib/admin/auth';
import { getOrder, updateOrder } from '@/lib/admin/orders';
import { sendShippedEmail } from '@/lib/admin/ship-email';

// Bulk status change from the orders list: { ids: [...], status: 'shipped'|'open'|'cancelled', carrier?, notify? }
export async function POST(req) {
  const denied = await apiGuard(); if (denied) return denied;
  const body = await req.json().catch(() => ({}));
  const ids = [...new Set(Array.isArray(body.ids) ? body.ids.map(String) : [])].slice(0, 200);
  const status = String(body.status || '');
  if (!ids.length) return Response.json({ error: 'No orders selected.' }, { status: 400 });
  if (!['open', 'shipped', 'cancelled'].includes(status)) return Response.json({ error: 'Invalid status.' }, { status: 400 });
  let changed = 0, emailed = 0, skipped = 0;
  const failed = [];
  for (const id of ids) {
    try {
      const before = await getOrder(id);
      if (!before) { failed.push(id); continue; }
      if (before.status === status) { skipped++; continue; }
      const patch = { status };
      if (status === 'shipped') {
        patch.shippedAt = Math.floor(Date.now() / 1000);
        if (body.carrier && !before.carrier) patch.carrier = String(body.carrier).slice(0, 40);
      }
      const o = await updateOrder(id, patch);
      changed++;
      if (status === 'shipped' && body.notify && o.email) {
        try { await sendShippedEmail(o); emailed++; } catch { failed.push(`#${o.number} (email)`); }
      }
    } catch { failed.push(id); }
  }
  const parts = [`${changed} order${changed === 1 ? '' : 's'} updated`];
  if (status === 'shipped' && body.notify) parts.push(`${emailed} shipping email${emailed === 1 ? '' : 's'} sent`);
  if (skipped) parts.push(`${skipped} already ${status}`);
  if (failed.length) parts.push(`failed: ${failed.join(', ')}`);
  return Response.json({ ok: true, message: parts.join(' · ') + '.' });
}
