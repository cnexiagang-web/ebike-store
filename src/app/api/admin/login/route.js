import { cookies } from 'next/headers';
import { checkPassword, sessionToken, cookieOptions, loginAllowed, loginFailed, adminConfigured } from '@/lib/admin/auth';

export async function POST(req) {
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  if (!adminConfigured()) return Response.json({ error: 'ADMIN_PASSWORD is not set in Vercel yet (at least 10 characters).' }, { status: 503 });
  if (!(await loginAllowed(ip))) return Response.json({ error: 'Too many attempts. Please try again in 15 minutes.' }, { status: 429 });
  let body = {};
  try { body = await req.json(); } catch {}
  if (!checkPassword(body.password)) {
    await loginFailed(ip);
    await new Promise((r) => setTimeout(r, 600));
    return Response.json({ error: 'Wrong password.' }, { status: 401 });
  }
  const c = await cookies();
  c.set({ ...cookieOptions, value: sessionToken() });
  return Response.json({ ok: true });
}

export async function DELETE() {
  const c = await cookies();
  c.set({ ...cookieOptions, value: '', maxAge: 0 });
  return Response.json({ ok: true });
}
