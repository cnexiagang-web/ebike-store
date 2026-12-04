import { CONFIG, money } from './config';

// Shop details used by the admin panel (emails, links). Edit lib/admin/config.json, not this file.
export const SITE = {
  name: CONFIG.shopName,
  url: (process.env.NEXT_PUBLIC_SITE_URL || CONFIG.siteUrl || '').replace(/\/$/, ''),
  email: CONFIG.email,
  street: CONFIG.address?.street || '',
  zip: CONFIG.address?.zip || '',
  city: CONFIG.address?.city || '',
  country: CONFIG.address?.country || '',
};

export const SHIPPING = CONFIG.defaults.shipping;

export function formatPrice(cents) { return money(cents); }
