'use client';
import { useEffect } from 'react';

export default function AdminError({ error, reset }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', fontFamily: 'Montserrat, system-ui, sans-serif', padding: 16 }}>
      <div style={{ maxWidth: 420, textAlign: 'center' }}>
        <h1 style={{ fontSize: 22, marginBottom: 8 }}>Admin could not be loaded</h1>
        <p style={{ color: '#555', marginBottom: 18 }}>Please reload. If it persists: turn off Chrome translation for this page and clear the cache.</p>
        <button type="button" onClick={() => window.location.reload()} style={{ background: '#000', color: '#fff', border: 0, borderRadius: 8, padding: '12px 20px', fontWeight: 700, cursor: 'pointer' }}>Reload</button>
      </div>
    </div>
  );
}
