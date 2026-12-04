import './admin.css';
import { CONFIG } from '@/lib/admin/config';
export const metadata = { title: { default: `${CONFIG.shopName} Admin`, template: `%s · ${CONFIG.shopName} Admin` }, robots: { index: false, follow: false }, other: { google: 'notranslate' } };
// translate="no": stops Chrome's auto-translate from rewriting the DOM, which crashes React (blank page).
export default function AdminRoot({ children }) { return <div translate="no" className="notranslate">{children}</div>; }
