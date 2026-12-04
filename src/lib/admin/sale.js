import { CONFIG } from './config';

// Optional store-wide sale (lib/admin/config.json → sale). While active every product price = sale price and
// the regular price is shown crossed out. EU: the crossed-out price must be the lowest price of the last 30 days.
const S = CONFIG.sale || {};
export const SALE = { percent: S.percent || 0, start: S.start, end: S.end, label: S.label || 'Sale' };
export const SALE_OVERRIDES = S.overrides || {};

export function saleActive(now = Date.now()) {
  return Boolean(S.enabled && SALE.percent > 0 && now >= Date.parse(SALE.start) && now <= Date.parse(SALE.end));
}

export function salePrice(cents, handle) {
  const pct = (handle && SALE_OVERRIDES[handle]) || SALE.percent;
  return Math.round(cents * (100 - pct) / 100);
}
