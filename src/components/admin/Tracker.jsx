'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// Sends anonymous page views + a heartbeat for the "live visitors" view. No cookies, no storage.
export function sendEvent(data) {
  try {
    const body = JSON.stringify(data);
    if (navigator.sendBeacon) navigator.sendBeacon('/api/t', new Blob([body], { type: 'text/plain' }));
    else fetch('/api/t', { method: 'POST', body, keepalive: true });
  } catch {}
}

export default function Tracker() {
  const pathname = usePathname();
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search);
    sendEvent({ e: 'pv', p: pathname, r: document.referrer, s: qs.get('utm_source') || '', g: qs.has('gclid') || qs.has('gbraid') || qs.has('wbraid') ? 1 : 0 });
  }, [pathname]);
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') sendEvent({ e: 'hb', p: window.location.pathname });
    }, 120000);
    return () => clearInterval(t);
  }, []);
  return null;
}
