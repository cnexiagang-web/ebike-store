'use client';
import { CONFIG } from '@/lib/admin/config';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const CARRIERS = CONFIG.carriers; // lib/admin/config.json
const CARRIER_LABELS = { Spedition: 'Freight forwarder', Andere: 'Other' };

// Orders list with checkboxes and bulk actions (mark shipped / open / cancelled).
export default function OrdersTable({ orders }) {
  const router = useRouter();
  const [sel, setSel] = useState(() => new Set());
  const [carrier, setCarrier] = useState('DHL');
  const [notify, setNotify] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState({ ok: '', err: '' });

  const all = orders.length > 0 && sel.size === orders.length;
  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggleAll = () => setSel(all ? new Set() : new Set(orders.map((o) => o.id)));

  async function run(status) {
    const ids = [...sel];
    if (!ids.length) return;
    const n = ids.length;
    const what = status === 'shipped' ? `Mark ${n} order${n > 1 ? 's' : ''} as shipped${notify ? ' and email each customer' : ''}?`
      : status === 'cancelled' ? `Mark ${n} order${n > 1 ? 's' : ''} as cancelled? (Refunds must be issued separately.)`
      : `Set ${n} order${n > 1 ? 's' : ''} back to open?`;
    if (!window.confirm(what)) return;
    setBusy(true); setMsg({ ok: '', err: '' });
    const r = await fetch('/api/admin/orders/bulk', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids, status, carrier, notify: status === 'shipped' && notify }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setMsg({ ok: '', err: j.error || 'Error' }); return; }
    setMsg({ ok: j.message || 'Saved.', err: '' });
    setSel(new Set());
    router.refresh();
  }

  return (
    <>
      <div className={`ad-bulk ${sel.size ? 'is-on' : ''}`}>
        <strong>{sel.size ? `${sel.size} selected` : 'Select orders to update them together'}</strong>
        {sel.size > 0 && <>
          <select className="ad-input ad-bulk__sel" value={carrier} onChange={(e) => setCarrier(e.target.value)} title="Carrier (used if the order has none yet)">
            {CARRIERS.map((c) => <option key={c} value={c}>{CARRIER_LABELS[c] || c}</option>)}
          </select>
          <label className="ad-check"><input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} /> Email customers</label>
          <button className="ad-btn ad-btn--primary ad-btn--sm" disabled={busy} onClick={() => run('shipped')}>Mark as shipped</button>
          <button className="ad-btn ad-btn--sm" disabled={busy} onClick={() => run('open')}>Mark as open</button>
          <button className="ad-btn ad-btn--danger ad-btn--sm" disabled={busy} onClick={() => run('cancelled')}>Cancel</button>
          <button className="ad-btn ad-btn--sm" disabled={busy} onClick={() => setSel(new Set())}>Clear</button>
        </>}
      </div>
      {msg.ok && <p className="ad-ok">{msg.ok}</p>}
      {msg.err && <p className="ad-error">{msg.err}</p>}
      <div className="ad-table-wrap"><table className="ad-table">
        <thead><tr>
          <th className="ad-cb"><input type="checkbox" checked={all} onChange={toggleAll} aria-label="Select all" /></th>
          <th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Payment</th><th>Fulfilment</th><th className="num">Total</th>
        </tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className={sel.has(o.id) ? 'is-selected' : ''} onClick={(e) => { if (!e.target.closest('a,input')) toggle(o.id); }}>
              <td className="ad-cb"><input type="checkbox" checked={sel.has(o.id)} onChange={() => toggle(o.id)} aria-label={`Select #${o.number}`} /></td>
              <td><Link href={`/admin/orders/${o.id}`}>#{o.number}</Link></td>
              <td className="ad-help">{o.date}</td>
              <td>{o.name || '–'}<div className="ad-help">{o.email}</div></td>
              <td>{o.qty} × <span className="ad-help">{o.title}</span></td>
              <td>{o.pay === 'refunded' ? <span className="ad-badge ad-badge--muted">refunded</span> : o.pay === 'paid' ? <span className="ad-badge ad-badge--good">paid</span> : <span className="ad-badge ad-badge--warn">{o.pay}</span>}</td>
              <td>{o.status === 'shipped' ? <span className="ad-badge ad-badge--dark">shipped</span> : o.status === 'cancelled' ? <span className="ad-badge ad-badge--bad">cancelled</span> : <span className="ad-badge ad-badge--warn">open</span>}</td>
              <td className="num"><strong>{o.total}</strong></td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </>
  );
}
