import crypto from 'node:crypto';
import { redis, asHash } from './redis';
import { TIME_ZONE } from './config';

// Cookieless visitor statistics. Nothing is stored in the browser. A visitor is counted by a
// hash of IP + user agent + a salt that changes every day, so the raw IP is never stored and
// visitors cannot be followed across days.
const TZ = TIME_ZONE;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|lighthouse|headless|vercel|monitor|curl|wget|python|axios/i;
const DAY_TTL = 60 * 60 * 24 * 400;

export function dayKey(d = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

function visitorId(ip, ua, day) {
  const salt = process.env.ANALYTICS_SALT || process.env.RESEND_API_KEY || 'shop-admin';
  return crypto.createHash('sha256').update(`${salt}|${day}|${ip}|${ua}`).digest('hex').slice(0, 16);
}

function cleanPath(p) {
  try { const u = new URL(p, 'https://x'); return u.pathname.slice(0, 200) || '/'; } catch { return '/'; }
}

function refHost(ref, host) {
  try { const u = new URL(ref); return u.hostname.replace(/^www\./, '') === host.replace(/^www\./, '') ? '' : u.hostname.replace(/^www\./, ''); } catch { return ''; }
}

export async function track(req, body) {
  const db = redis();
  if (!db) return;
  const ua = req.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua)) return;
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || '0';
  const day = dayKey();
  const vid = visitorId(ip, ua, day);
  const now = Date.now();
  const path = cleanPath(body.p || '/');
  if (path.startsWith('/admin')) return;
  const p = db.pipeline();
  p.zadd('live', { score: now, member: vid });
  p.hset('live:info', { [vid]: JSON.stringify({ p: path, c: req.headers.get('x-vercel-ip-country') || '', ci: decodeURIComponent(req.headers.get('x-vercel-ip-city') || ''), m: /mobile|android|iphone/i.test(ua) ? 1 : 0, t: now }) });
  const k = `a:${day}`;
  if (body.e === 'pv') {
    p.incr(`${k}:pv`);
    p.pfadd(`${k}:uv`, vid);
    p.hincrby(`${k}:pages`, path, 1);
    const r = refHost(body.r || '', new URL(req.url).hostname);
    const utm = (body.s || '').slice(0, 40);
    const src = utm || r || (body.g ? 'google ads' : '');
    if (src) p.hincrby(`${k}:ref`, src, 1);
    if (body.g) p.incr(`${k}:ads`);
    p.hincrby(`${k}:dev`, /mobile|android|iphone/i.test(ua) ? 'Mobile' : /ipad|tablet/i.test(ua) ? 'Tablet' : 'Desktop', 1);
    const country = req.headers.get('x-vercel-ip-country');
    if (country) p.hincrby(`${k}:country`, country, 1);
  } else if (body.e === 'atc') {
    p.incr(`${k}:atc`);
    if (body.h) { p.hincrby(`${k}:atcp`, String(body.h).slice(0, 120), Number(body.q) || 1); }
    p.pfadd(`${k}:atcu`, vid);
  } else if (body.e === 'co') {
    p.incr(`${k}:co`);
    p.pfadd(`${k}:cou`, vid);
  }
  // keep live set small (only now and then, to save database requests)
  if (Math.random() < 0.1) p.zremrangebyscore('live', 0, now - 10 * 60 * 1000);
  await p.exec();
}

export async function liveVisitors(windowMs = 150 * 1000) {
  try { return await liveVisitorsDb(windowMs); } catch (e) { console.error('liveVisitors failed', e.message); return []; }
}

async function liveVisitorsDb(windowMs = 150 * 1000) {
  const db = redis();
  if (!db) return [];
  const now = Date.now();
  const ids = await db.zrange('live', now - windowMs, now, { byScore: true });
  if (!ids.length) return [];
  const info = await db.hmget('live:info', ...ids);
  return ids.map((id, n) => {
    let i = Array.isArray(info) ? info[n] : info && info[id];
    try { i = typeof i === 'string' ? JSON.parse(i) : i; } catch { i = null; }
    return { id, ...(i || {}) };
  }).sort((a, b) => (b.t || 0) - (a.t || 0));
}

export function lastDays(n) {
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) out.push(dayKey(new Date(now.getTime() - i * 86400000)));
  return [...new Set(out)];
}

export async function dailyStats(days) {
  try { return await dailyStatsDb(days); } catch (e) { console.error('dailyStats failed', e.message); return days.map((d) => ({ day: d, pv: 0, uv: 0, atc: 0, co: 0, atcu: 0, cou: 0, ads: 0 })); }
}

async function dailyStatsDb(days) {
  const db = redis();
  if (!db) return days.map((d) => ({ day: d, pv: 0, uv: 0, atc: 0, co: 0, atcu: 0, cou: 0, ads: 0 }));
  const p = db.pipeline();
  for (const d of days) {
    p.get(`a:${d}:pv`); p.pfcount(`a:${d}:uv`); p.get(`a:${d}:atc`); p.get(`a:${d}:co`); p.pfcount(`a:${d}:atcu`); p.pfcount(`a:${d}:cou`); p.get(`a:${d}:ads`);
  }
  const r = await p.exec();
  return days.map((d, i) => ({ day: d, pv: +r[i * 7] || 0, uv: +r[i * 7 + 1] || 0, atc: +r[i * 7 + 2] || 0, co: +r[i * 7 + 3] || 0, atcu: +r[i * 7 + 4] || 0, cou: +r[i * 7 + 5] || 0, ads: +r[i * 7 + 6] || 0 }));
}

// Sum of hash fields over several days, sorted desc.
export async function topOver(days, field, limit = 15) {
  try { return await topOverDb(days, field, limit); } catch (e) { console.error('topOver failed', e.message); return []; }
}

async function topOverDb(days, field, limit = 15) {
  const db = redis();
  if (!db) return [];
  const p = db.pipeline();
  for (const d of days) p.hgetall(`a:${d}:${field}`);
  const r = await p.exec();
  const sum = {};
  for (const h of r) for (const [k, v] of Object.entries(asHash(h))) sum[k] = (sum[k] || 0) + Number(v);
  return Object.entries(sum).sort((a, b) => b[1] - a[1]).slice(0, limit);
}

export async function uniqueOver(days) {
  try { return await uniqueOverDb(days); } catch (e) { console.error('uniqueOver failed', e.message); return 0; }
}

async function uniqueOverDb(days) {
  const db = redis();
  if (!db || !days.length) return 0;
  return db.pfcount(...days.map((d) => `a:${d}:uv`));
}
