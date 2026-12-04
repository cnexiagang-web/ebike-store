'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SyncButton() {
  const router = useRouter();
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <>
      {msg && <span className="ad-help">{msg}</span>}
      <button className="ad-btn" disabled={busy} onClick={async () => {
        setBusy(true); setMsg('');
        const r = await fetch('/api/admin/orders/sync', { method: 'POST' });
        const j = await r.json().catch(() => ({}));
        setMsg(r.ok ? `${j.synced || 0} new orders loaded` : j.error || 'Error'); setBusy(false); router.refresh();
      }}>{busy ? 'Loading …' : '↻ Sync with Stripe'}</button>
    </>
  );
}
