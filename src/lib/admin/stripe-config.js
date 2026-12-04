import Stripe from 'stripe';
import { redis, parse } from './redis';

// Stripe keys + account name entered in /admin/stripe (stored server-side in Redis).
// Falls back to the Vercel environment variables when nothing is saved.
// The keys saved in the admin panel always win. If the database read fails we retry and then use the
// last keys we read successfully. We never silently switch to the Vercel keys (another Stripe account):
// that mixed two accounts in one checkout and caused "No such checkout.session".
let cached = null;
async function readSaved() {
  const db = redis();
  if (!db) return {};
  let lastErr;
  for (let i = 0; i < 3; i++) {
    try {
      const saved = parse(await db.get('stripe:config'), {}) || {};
      cached = saved;
      return saved;
    } catch (e) { lastErr = e; await new Promise((r) => setTimeout(r, 150 * (i + 1))); }
  }
  if (cached) return cached;
  throw new Error(`Stripe settings could not be read from the database: ${lastErr?.message || 'unknown error'}`);
}

export async function getStripeConfig() {
  const saved = await readSaved();
  return {
    accountName: saved.accountName || '',
    secretKey: saved.secretKey || process.env.STRIPE_SECRET_KEY || '',
    publishableKey: saved.publishableKey || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '',
    source: saved.secretKey ? 'admin' : process.env.STRIPE_SECRET_KEY ? 'vercel' : 'none',
  };
}

export async function getStripe() {
  const { secretKey } = await getStripeConfig();
  return secretKey ? new Stripe(secretKey) : null;
}

export async function saveStripeConfig(next) {
  const db = redis();
  if (!db) throw new Error('No database connected.');
  const cur = parse(await db.get('stripe:config'), {}) || {};
  const merged = { ...cur, ...next, updated: Date.now() };
  await db.set('stripe:config', JSON.stringify(merged));
  cached = merged;
}

export const mask = (k) => (k ? `${k.slice(0, 8)}…${k.slice(-4)}` : '');

// Is the shop taking real payments? Green only for a working live key on an account that can charge.
export async function stripeStatus() {
  let secretKey = '';
  try { ({ secretKey } = await getStripeConfig()); } catch { return { live: false, label: 'Database not reachable – retry' }; }
  if (!secretKey) return { live: false, label: 'Not live – no key' };
  if (!/_live_/.test(secretKey)) return { live: false, label: 'Not live – test mode' };
  const stripe = new Stripe(secretKey);
  try { await stripe.checkout.sessions.list({ limit: 1 }); }
  catch { return { live: false, label: 'Not live – invalid key' }; }
  let stripeName = '';
  try {
    const a = await stripe.accounts.retrieve();
    stripeName = (a && (a.settings?.dashboard?.display_name || a.business_profile?.name || a.company?.name || a.settings?.payments?.statement_descriptor)) || '';
    if (a && a.charges_enabled === false) return { live: false, label: 'Not live – payments disabled', stripeName };
  } catch {}
  return { live: true, label: 'Live', stripeName };
}
