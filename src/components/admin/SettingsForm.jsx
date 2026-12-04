'use client';
import { CURRENCY_SYMBOL } from '@/lib/admin/config';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

const e2c = (v) => Math.round(Number(String(v).replace(',', '.')) * 100);
const c2e = (c) => (c / 100).toFixed(2);

export default function SettingsForm({ initial, defaults }) {
  const router = useRouter();
  const [s, setS] = useState(() => ({
    ...initial,
    ship: Object.fromEntries(Object.entries(initial.shipping).map(([k, m]) => [k, { ...m, small: c2e(m.small), bulky: c2e(m.bulky) }])),
  }));
  const [msg, setMsg] = useState({ ok: '', err: '' });
  const [busy, setBusy] = useState(false);
  const set = (k, v) => setS((x) => ({ ...x, [k]: v }));
  const setShip = (m, k, v) => setS((x) => ({ ...x, ship: { ...x.ship, [m]: { ...x.ship[m], [k]: v } } }));

  async function save() {
    setBusy(true); setMsg({ ok: '', err: '' });
    const shipping = Object.fromEntries(Object.entries(s.ship).map(([k, m]) => [k, { label: m.label, small: e2c(m.small), bulky: e2c(m.bulky), min: Number(m.min), max: Number(m.max) }]));
    const body = { announcement: s.announcement, ticker: s.ticker, heroKicker: s.heroKicker, heroLine1: s.heroLine1, heroLine2: s.heroLine2, heroText: s.heroText, shipping, notifyEmail: s.notifyEmail, googleAdsId: s.googleAdsId, googleAdsPurchaseLabel: s.googleAdsPurchaseLabel, checkoutEnabled: !!s.checkoutEnabled };
    const r = await fetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) setMsg({ ok: '', err: j.error || 'Error' }); else { setMsg({ ok: 'Saved. The shop has been updated.', err: '' }); router.refresh(); }
  }

  return (
    <div className="ad-grid">
      <div className="ad-card ad-form">
        <h2>Orders</h2>
        <label className="ad-check"><input type="checkbox" checked={!!s.checkoutEnabled} onChange={(e) => set('checkoutEnabled', e.target.checked)} /> Checkout open (off = customers temporarily cannot order)</label>
        <label>Send new-order notifications to<input type="email" value={s.notifyEmail} onChange={(e) => set('notifyEmail', e.target.value)} /></label>
      </div>
      <div className="ad-card ad-form">
        <h2>Shop texts</h2>
        <label>Announcement bar (top)<input value={s.announcement} onChange={(e) => set('announcement', e.target.value)} /></label>
        <label>Ticker (separate with |)<input value={s.ticker} onChange={(e) => set('ticker', e.target.value)} /></label>
        <div className="ad-row">
          <label>Hero – kicker<input value={s.heroKicker} onChange={(e) => set('heroKicker', e.target.value)} /></label>
          <label>Hero – line 1 (white)<input value={s.heroLine1} onChange={(e) => set('heroLine1', e.target.value)} /></label>
          <label>Hero – line 2 (accent colour)<input value={s.heroLine2} onChange={(e) => set('heroLine2', e.target.value)} /></label>
        </div>
        <label>Hero – text<textarea value={s.heroText} onChange={(e) => set('heroText', e.target.value)} style={{ minHeight: 70 }} /></label>
        <button type="button" className="ad-btn ad-btn--sm" style={{ justifySelf: 'start' }} onClick={() => setS((x) => ({ ...x, announcement: defaults.announcement, ticker: defaults.ticker, heroKicker: defaults.heroKicker, heroLine1: defaults.heroLine1, heroLine2: defaults.heroLine2, heroText: defaults.heroText }))}>Reset texts to default</button>
      </div>
      <div className="ad-card ad-form">
        <h2>Shipping</h2>
        {Object.entries(s.ship).map(([k, m]) => (
          <div className="ad-row" key={k}>
            <label>Name<input value={m.label} onChange={(e) => setShip(k, 'label', e.target.value)} /></label>
            <label>Regular items ({CURRENCY_SYMBOL})<input inputMode="decimal" value={m.small} onChange={(e) => setShip(k, 'small', e.target.value)} /></label>
            <label>Large / bulky items ({CURRENCY_SYMBOL})<input inputMode="decimal" value={m.bulky} onChange={(e) => setShip(k, 'bulky', e.target.value)} /></label>
            <label>Business days from<input type="number" min="0" value={m.min} onChange={(e) => setShip(k, 'min', e.target.value)} /></label>
            <label>to<input type="number" min="0" value={m.max} onChange={(e) => setShip(k, 'max', e.target.value)} /></label>
          </div>
        ))}
        <p className="ad-help">Applies to cart, checkout, product pages and the Google feed. Afterwards, also update the shipping page and, if needed, Merchant Center so prices match everywhere.</p>
      </div>
      <div className="ad-card ad-form">
        <h2>Google Ads conversion tracking</h2>
        <div className="ad-row">
          <label>Conversion ID<input value={s.googleAdsId} onChange={(e) => set('googleAdsId', e.target.value)} placeholder="AW-…" /></label>
          <label>Purchase label<input value={s.googleAdsPurchaseLabel} onChange={(e) => set('googleAdsPurchaseLabel', e.target.value)} /></label>
        </div>
      </div>
      <div className="ad-sticky-save">
        <button className="ad-btn ad-btn--primary" disabled={busy} onClick={save}>{busy ? 'Saving …' : 'Save settings'}</button>
        {msg.ok && <span className="ad-ok">{msg.ok}</span>}{msg.err && <span className="ad-error">{msg.err}</span>}
      </div>
    </div>
  );
}
