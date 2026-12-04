import cfg from './config.json';

// All shop-specific values of the admin panel come from lib/admin/config.json.
export const CONFIG = cfg;
export const LOCALE = cfg.locale || 'en-GB';
export const CURRENCY = cfg.currency || 'EUR';
export const TIME_ZONE = cfg.timeZone || 'UTC';

// Currency symbol for labels like "Price (€)".
export const CURRENCY_SYMBOL = (() => {
  try {
    return new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY }).formatToParts(0).find((p) => p.type === 'currency')?.value || CURRENCY;
  } catch { return CURRENCY; }
})();

export const money = (cents) => new Intl.NumberFormat(LOCALE, { style: 'currency', currency: CURRENCY }).format((cents || 0) / 100);
