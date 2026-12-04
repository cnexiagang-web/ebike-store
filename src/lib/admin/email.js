import { CONFIG } from './config';
import { SITE } from './site';

// Sends an email through Resend (https://resend.com). Needs RESEND_API_KEY in the environment.
export async function sendEmail({ to, subject, html, text, idempotencyKey, replyTo }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error('RESEND_API_KEY missing');
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}) },
    body: JSON.stringify({ from: process.env.EMAIL_FROM || CONFIG.emailFrom, to: [to], subject, html, text, reply_to: replyTo || SITE.email }),
  });
  if (!r.ok) throw new Error(`Resend ${r.status}: ${await r.text()}`);
  return r.json();
}
