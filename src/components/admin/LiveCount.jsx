'use client';
import { useEffect, useState } from 'react';

export default function LiveCount({ initial = 0 }) {
  const [n, setN] = useState(initial);
  useEffect(() => {
    const load = () => fetch('/api/admin/live', { cache: 'no-store' }).then((r) => r.json()).then((j) => setN(j.visitors?.length || 0)).catch(() => {});
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);
  return <><span className="ad-dot" />{n}</>;
}
