import { apiGuard } from '@/lib/admin/auth';
import { saveSettings } from '@/lib/admin/settings';

const str = (v, n = 500) => String(v ?? '').slice(0, n);

export async function PUT(req) {
  const denied = await apiGuard(); if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  const shipping = {};
  for (const k of ['standard', 'express']) {
    const m = b.shipping?.[k];
    if (!m) continue;
    const small = Math.round(Number(m.small)), bulky = Math.round(Number(m.bulky)), min = Math.round(Number(m.min)), max = Math.round(Number(m.max));
    if (![small, bulky].every((x) => x >= 0 && x < 100000) || !(min >= 0 && max >= min && max < 60)) return Response.json({ error: `Shipping "${k}" is invalid.` }, { status: 400 });
    shipping[k] = { label: str(m.label, 40) || k, small, bulky, min, max };
  }
  if (b.notifyEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.notifyEmail)) return Response.json({ error: 'Email address is invalid.' }, { status: 400 });
  if (b.googleAdsId && !/^AW-\d+$/.test(b.googleAdsId)) return Response.json({ error: 'Conversion ID must look like AW-123456.' }, { status: 400 });
  try {
    await saveSettings({
      announcement: str(b.announcement, 200), ticker: str(b.ticker, 300), heroKicker: str(b.heroKicker, 80), heroLine1: str(b.heroLine1, 30), heroLine2: str(b.heroLine2, 30), heroText: str(b.heroText, 400),
      shipping, notifyEmail: str(b.notifyEmail, 120), googleAdsId: str(b.googleAdsId, 40), googleAdsPurchaseLabel: str(b.googleAdsPurchaseLabel, 80), checkoutEnabled: !!b.checkoutEnabled,
    });
    return Response.json({ ok: true });
  } catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
