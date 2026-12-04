'use client';
import { useState } from 'react';

export default function LoginForm() {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setErr('');
    const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: pw }) });
    if (r.ok) { window.location.href = '/admin'; return; }
    const j = await r.json().catch(() => ({}));
    setErr(j.error || 'Login failed.'); setBusy(false);
  }
  return (
    <form onSubmit={submit} className="ad-form">
      <label>Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus autoComplete="current-password" /></label>
      {err && <p className="ad-error">{err}</p>}
      <button className="ad-btn ad-btn--primary" disabled={busy}>{busy ? 'Logging in …' : 'Log in'}</button>
    </form>
  );
}
