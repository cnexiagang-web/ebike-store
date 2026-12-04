'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function StripeForm({ accountName, secretMasked, publishableMasked, source }) {
  const router = useRouter();
  const [name, setName] = useState(accountName);
  const [sk, setSk] = useState('');
  const [pk, setPk] = useState('');
  const [msg, setMsg] = useState({ ok: '', err: '' });
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true); setMsg({ ok: '', err: '' });
    const r = await fetch('/api/admin/stripe', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accountName: name, secretKey: sk, publishableKey: pk }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { setMsg({ ok: '', err: j.error || 'Error while saving.' }); return; }
    setSk(''); setPk(''); setMsg({ ok: 'Saved. Checkout now uses these keys.', err: '' }); router.refresh();
  }

  return (
    <div className="ad-card ad-form" style={{ maxWidth: 640 }}>
      <label>Account name
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. My Shop" />
      </label>
      <label>Secret Key
        <input type="password" value={sk} onChange={(e) => setSk(e.target.value)} autoComplete="off" spellCheck="false" placeholder={secretMasked ? `saved: ${secretMasked}` : 'sk_live_… or rk_live_…'} />
        <span className="ad-help">Leave empty to keep the saved key.</span>
      </label>
      <label>Publishable Key
        <input value={pk} onChange={(e) => setPk(e.target.value)} autoComplete="off" spellCheck="false" placeholder={publishableMasked ? `saved: ${publishableMasked}` : 'pk_live_…'} />
        <span className="ad-help">Required for embedded checkout on /checkout (leave empty to keep saved key).</span>
      </label>
      {source === 'vercel' && <p className="ad-help">Currently the keys from Vercel are used. Once you save here, these take effect.</p>}
      <div className="ad-actions">
        <button className="ad-btn ad-btn--primary" disabled={busy} onClick={save}>{busy ? 'Checking …' : 'Save'}</button>
      </div>
      {msg.ok && <p className="ad-ok">{msg.ok}</p>}
      {msg.err && <p className="ad-error">{msg.err}</p>}
    </div>
  );
}
