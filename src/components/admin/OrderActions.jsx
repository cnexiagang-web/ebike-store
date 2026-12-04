'use client';
import { CONFIG } from '@/lib/admin/config';
import { CURRENCY_SYMBOL } from '@/lib/admin/config';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const CARRIERS = CONFIG.carriers; // lib/admin/config.json
const CARRIER_LABELS = { Spedition: 'Freight forwarder', Andere: 'Other' };

export default function OrderActions({ order }) {
  const router = useRouter();
  const [carrier, setCarrier] = useState(order.carrier || 'DHL');
  const [tracking, setTracking] = useState(order.tracking || '');
  const [note, setNote] = useState(order.note || '');
  const [notify, setNotify] = useState(true);
  const [refund, setRefund] = useState(((order.total - (order.refunded || 0)) / 100).toFixed(2));
  const [msg, setMsg] = useState({ ok: '', err: '' });
  const [busy, setBusy] = useState(false);

  async function call(method, body, url = `/api/admin/orders/${order.id}`) {
    setBusy(true); setMsg({ ok: '', err: '' });
    const r = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setMsg({ ok: '', err: j.error || 'Error' }); return false; }
    setMsg({ ok: j.message || 'Saved.', err: '' }); router.refresh(); return true;
  }

  return (
    <div className="ad-card">
      <h2>Manage</h2>
      <div className="ad-form">
        <div className="ad-row">
          <label>Carrier<select value={carrier} onChange={(e) => setCarrier(e.target.value)}>{CARRIERS.map((c) => <option key={c} value={c}>{CARRIER_LABELS[c] || c}</option>)}</select></label>
          <label>Tracking number<input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder="optional" /></label>
        </div>
        <label>Internal note<textarea value={note} onChange={(e) => setNote(e.target.value)} style={{ minHeight: 70 }} /></label>
        <label className="ad-check"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Notify customer of shipment by email</label>
        <div className="ad-actions">
          <button className="ad-btn ad-btn--primary" disabled={busy || order.status === 'cancelled'} onClick={() => call('PATCH', { status: 'shipped', carrier, tracking, note, notify })}>{order.status === 'shipped' ? 'Update shipment' : 'Mark as shipped'}</button>
          <button className="ad-btn" disabled={busy} onClick={() => call('PATCH', { note, carrier, tracking })}>Save only</button>
          {order.status === 'shipped' && <button className="ad-btn" disabled={busy} onClick={() => call('PATCH', { status: 'open' })}>Reopen</button>}
        </div>
        <hr style={{ border: 0, borderTop: '1px solid #eee', margin: '6px 0' }} />
        <div className="ad-row" style={{ alignItems: 'end' }}>
          <label>Refund ({CURRENCY_SYMBOL})<input type="number" step="0.01" min="0.01" max={((order.total - (order.refunded || 0)) / 100).toFixed(2)} value={refund} onChange={(e) => setRefund(e.target.value)} /></label>
          <button className="ad-btn ad-btn--danger" disabled={busy || !order.paymentIntent || order.refunded >= order.total} onClick={() => {
            if (window.confirm(`Refund ${CURRENCY_SYMBOL}${refund} to ${order.email || 'the customer'}? The money is returned via Stripe and this cannot be undone.`)) call('POST', { action: 'refund', amount: Math.round(Number(refund) * 100) });
          }}>Refund</button>
          <button className="ad-btn ad-btn--danger" disabled={busy || order.status === 'cancelled'} onClick={() => {
            if (window.confirm('Mark this order as cancelled? (Any refund must be issued separately.)')) call('PATCH', { status: 'cancelled', note });
          }}>Cancel order</button>
        </div>
        {msg.ok && <p className="ad-ok">{msg.ok}</p>}
        {msg.err && <p className="ad-error">{msg.err}</p>}
      </div>
    </div>
  );
}
