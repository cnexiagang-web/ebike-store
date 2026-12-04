import { requireAdmin } from '@/lib/admin/auth';
import { hasDb, redis, lastRedisError } from '@/lib/admin/redis';
import AdminNav from '@/components/admin/AdminNav';
import { LOCALE, TIME_ZONE } from '@/lib/admin/config';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }) {
  await requireAdmin();
  let dbError = '';
  try { if (redis()) await redis().ping(); } catch (e) { dbError = e?.message || String(e); }
  const recent = lastRedisError();
  let errs = [];
  try { errs = ((await redis()?.lrange('errors:recent', 0, 4)) || []).map((x) => (typeof x === 'string' ? JSON.parse(x) : x)).filter((e) => Date.now() - e.at < 2 * 3600 * 1000); } catch {}
  return (
    <div className="ad">
      <AdminNav />
      <div className="ad-main">
        {!hasDb() && <p className="ad-alert" style={{ marginBottom: 14 }}>No database connected. In Vercel, connect “Upstash for Redis” to this project and redeploy – until then, analytics, live visitors and editing won’t work.</p>}
        {(dbError || recent) && <p className="ad-alert" style={{ marginBottom: 14 }}>Database {dbError ? 'not reachable' : 'had a hiccup'}: {dbError || recent}</p>}
        {errs.length > 0 && <details className="ad-alert" style={{ marginBottom: 14 }}><summary>{errs.length} server error{errs.length > 1 ? 's' : ''} in the last 2 hours (latest: {errs[0].path})</summary>{errs.map((e, i) => <pre key={i} style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{new Date(e.at).toLocaleTimeString(LOCALE, { timeZone: TIME_ZONE })} {e.path}{'\n'}{e.msg}{'\n'}{e.stack}</pre>)}</details>}
        {children}
      </div>
    </div>
  );
}
