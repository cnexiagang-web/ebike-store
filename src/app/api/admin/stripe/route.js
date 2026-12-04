import Stripe from 'stripe';
import { apiGuard } from '@/lib/admin/auth';
import { getStripeConfig, saveStripeConfig } from '@/lib/admin/stripe-config';

export async function PUT(req) {
  const denied = await apiGuard(); if (denied) return denied;
  const b = await req.json().catch(() => ({}));
  const accountName = String(b.accountName || '').trim().slice(0, 80);
  const secretKey = String(b.secretKey || '').trim();
  const publishableKey = String(b.publishableKey || '').trim();
  if (secretKey && !/^(sk|rk)_(live|test)_[A-Za-z0-9]{10,}$/.test(secretKey)) return Response.json({ error: 'The secret key must start with sk_live_, sk_test_, rk_live_ or rk_test_.' }, { status: 400 });
  if (publishableKey && !/^pk_(live|test)_[A-Za-z0-9]{10,}$/.test(publishableKey)) return Response.json({ error: 'The publishable key must start with pk_live_ or pk_test_.' }, { status: 400 });
  const cur = await getStripeConfig();
  const sk = secretKey || cur.secretKey;
  const pk = publishableKey || cur.publishableKey;
  if (sk && pk && sk.split('_')[1] !== pk.split('_')[1]) return Response.json({ error: 'Secret and publishable key must both be live or both be test.' }, { status: 400 });
  if (secretKey) {
    try { await new Stripe(secretKey).checkout.sessions.list({ limit: 1 }); }
    catch { return Response.json({ error: 'Stripe does not accept this secret key.' }, { status: 400 }); }
  }
  const patch = { accountName };
  if (secretKey) patch.secretKey = secretKey;
  if (publishableKey) patch.publishableKey = publishableKey;
  try { await saveStripeConfig(patch); return Response.json({ ok: true }); }
  catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
