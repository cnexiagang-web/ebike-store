import { Redis } from '@upstash/redis';

// Upstash Redis (Vercel Marketplace). Works with either env naming the integration sets.
let client = null;
let lastError = '';
let lastErrorAt = 0;
// Only report errors from the last 5 minutes (an old error stays in memory on a warm server otherwise).
export const lastRedisError = () => (Date.now() - lastErrorAt < 5 * 60 * 1000 ? lastError : '');
export function redis() {
  if (client) return client;
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const raw = new Redis({ url, token, automaticDeserialization: false });
  // Retry every command a few times: the database sometimes answers with an error under load,
  // which used to crash admin pages and mix up the Stripe keys.
  client = new Proxy(raw, {
    get(target, prop) {
      const v = target[prop];
      if (typeof v !== 'function' || prop === 'pipeline' || prop === 'multi') return typeof v === 'function' ? v.bind(target) : v;
      return async (...args) => {
        let last;
        for (let i = 0; i < 3; i++) {
          try { return await v.apply(target, args); } catch (e) { last = e; if (/max requests limit/i.test(e?.message || '')) { lastError = `${new Date().toISOString()} ${e.message}`; lastErrorAt = Date.now(); throw e; } lastError = `${new Date().toISOString()} ${String(prop)}: ${e?.message || e}`; lastErrorAt = Date.now(); await new Promise((r) => setTimeout(r, 120 * (i + 1))); }
        }
        throw last;
      };
    },
  });
  return client;
}

export const hasDb = () => Boolean(redis());

export function parse(v, fallback = null) {
  if (v == null) return fallback;
  if (typeof v !== 'string') return v;
  try { return JSON.parse(v); } catch { return fallback; }
}

// HGETALL comes back as [field, value, field, value, …] when automatic deserialization is off.
export function asHash(v) {
  if (!v) return {};
  if (Array.isArray(v)) {
    const o = {};
    for (let i = 0; i + 1 < v.length; i += 2) o[v[i]] = v[i + 1];
    return o;
  }
  return v;
}
