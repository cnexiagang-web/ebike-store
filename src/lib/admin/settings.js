import { unstable_cache, revalidateTag, revalidatePath } from 'next/cache';
import { redis, parse } from './redis';
import { CONFIG } from './config';

// Store settings editable in /admin/settings. Defaults come from lib/admin/config.json → defaults.
export const DEFAULT_SETTINGS = { ...CONFIG.defaults, notifyEmail: CONFIG.email, emailFrom: '' };

async function readSettings() {
  const db = redis();
  if (!db) return DEFAULT_SETTINGS;
  try {
    const saved = parse(await db.get('settings'), {});
    return { ...DEFAULT_SETTINGS, ...saved, shipping: { ...DEFAULT_SETTINGS.shipping, ...(saved.shipping || {}) } };
  } catch (e) {
    console.error('settings read failed', e.message);
    return DEFAULT_SETTINGS;
  }
}

export const getSettings = unstable_cache(readSettings, ['settings-v1'], { tags: ['settings'], revalidate: 300 });

export async function saveSettings(patch) {
  const db = redis();
  if (!db) throw new Error('No database connected.');
  const current = parse(await db.get('settings'), {});
  const next = { ...current, ...patch };
  await db.set('settings', JSON.stringify(next));
  revalidateTag('settings', { expire: 0 });
  revalidatePath('/', 'layout');
  return next;
}

// Public subset passed to the browser.
export function publicSettings(s) {
  return { shipping: s.shipping, googleAdsId: s.googleAdsId, googleAdsPurchaseLabel: s.googleAdsPurchaseLabel, checkoutEnabled: s.checkoutEnabled };
}
