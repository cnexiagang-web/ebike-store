import { sendEmail } from './email';
import { SITE } from './site';
import { CONFIG } from './config';

// Shipping confirmation email to the customer. Texts: lib/admin/config.json → shippedEmail.
const TRACK = {
  Posten: (n) => `https://sporing.posten.no/sporing/${encodeURIComponent(n)}`,
  Bring: (n) => `https://sporing.bring.no/sporing/${encodeURIComponent(n)}`,
  PostNord: (n) => `https://my.postnord.no/tracking/${encodeURIComponent(n)}`,
  Helthjem: (n) => `https://helthjem.no/sporing?code=${encodeURIComponent(n)}`,
  DHL: (n) => `https://www.dhl.com/no-nb/home/tracking.html?tracking-id=${encodeURIComponent(n)}`,
  DPD: (n) => `https://tracking.dpd.de/status/en_US/parcel/${encodeURIComponent(n)}`,
  Hermes: (n) => `https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation#${encodeURIComponent(n)}`,
  GLS: (n) => `https://gls-group.com/track/${encodeURIComponent(n)}`,
  UPS: (n) => `https://www.ups.com/track?tracknum=${encodeURIComponent(n)}`,
  FedEx: (n) => `https://www.fedex.com/fedextrack/?trknbr=${encodeURIComponent(n)}`,
  USPS: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(n)}`,
};
const esc = (s) => String(s || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (t, v) => String(t || '').replace(/\{(\w+)\}/g, (_, k) => (v[k] ?? ''));

export async function sendShippedEmail(o) {
  const T = CONFIG.shippedEmail;
  const link = o.tracking && TRACK[o.carrier] ? TRACK[o.carrier](o.tracking) : '';
  const v = { number: o.number, firstName: esc((o.name || '').split(' ')[0]), carrier: o.carrier ? fill(T.carrierPart, { carrier: esc(o.carrier) }) : '' };
  const footer = [SITE.name, SITE.street, `${SITE.zip} ${SITE.city}`.trim(), SITE.email].filter(Boolean).map(esc).join(' · ');
  const html = `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#111"><div style="background:#000;color:#fff;padding:18px 22px;font-size:24px;font-weight:800">${esc(CONFIG.adminLogo || SITE.name)}</div><div style="padding:22px">
        <h1 style="font-size:20px">${T.heading}</h1>
        <p>${fill(T.body, v)}</p>
        ${o.tracking ? `<p>${T.trackingLabel}: <strong>${esc(o.tracking)}</strong>${link ? `<br><a href="${link}" style="color:#c8102e">${T.trackLink}</a>` : ''}</p>` : ''}
        <ul>${o.items.map((i) => `<li>${i.qty} × ${esc(i.title)}</li>`).join('')}</ul>
        <p>${T.questions}</p></div>
        <div style="background:#000;color:#bbb;padding:14px 22px;font-size:12px">${footer}</div></div>`;
  const text = `${fill(T.subject, { number: o.number })}. ${o.carrier || ''} ${o.tracking || ''} ${link}`.trim();
  await sendEmail({ to: o.email, subject: fill(T.subject, { number: o.number }), html, text, idempotencyKey: `ship-${o.id}-${o.tracking || 'x'}` });
}
