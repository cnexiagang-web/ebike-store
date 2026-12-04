'use client';
import { CONFIG } from '@/lib/admin/config';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  ['Overview', '/admin', '◎'],
  ['Live', '/admin/live', '●'],
  ['Orders', '/admin/orders', '▤'],
  ['Checkouts & carts', '/admin/checkouts', '⇢'],
  ['Customers', '/admin/customers', '☺'],
  ['Products', '/admin/products', '▦'],
  ['Bestsellers', '/admin/bestsellers', '★'],
  ['Analytics', '/admin/analytics', '▲'],
];
const NAV2 = [
  ['Settings', '/admin/settings', '⚙'],
  ['Stripe', '/admin/stripe', '€'],
];

export default function AdminNav() {
  const path = usePathname();
  const active = (h) => (h === '/admin' ? path === '/admin' : path.startsWith(h));
  const item = ([t, h, i]) => <Link key={h} href={h} className={active(h) ? 'is-active' : ''}><span className="ad-ico">{i}</span>{t}</Link>;
  return (
    <aside className="ad-side">
      <div className="ad-logo">{CONFIG.adminLogo} <span>admin</span></div>
      <nav className="ad-nav">
        {NAV.map(item)}
        <div className="ad-nav__sep">Shop</div>
        {NAV2.map(item)}
      </nav>
      <div className="ad-side__foot">
        <a href="/" target="_blank" rel="noreferrer">↗ View shop</a>
        <button type="button" onClick={async () => { await fetch('/api/admin/login', { method: 'DELETE' }); window.location.href = '/admin/login'; }}>Log out</button>
      </div>
    </aside>
  );
}
