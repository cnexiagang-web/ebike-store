import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { redis } from './redis';

// Admin login. The password is the ADMIN_PASSWORD environment variable (set in Vercel).
const COOKIE = 'shop_admin';
const MAX_AGE = 60 * 60 * 24 * 7;

function secret() {
  const pw = process.env.ADMIN_PASSWORD || '';
  return crypto.createHash('sha256').update(`shop-admin|${pw}|${process.env.ADMIN_SECRET || ''}`).digest();
}

function sign(ts) {
  return crypto.createHmac('sha256', secret()).update(String(ts)).digest('hex');
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length >= 10);
}

export function checkPassword(input) {
  if (!adminConfigured()) return false;
  const a = crypto.createHash('sha256').update(String(input || '')).digest();
  const b = crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

export function sessionToken() {
  const ts = Date.now();
  return `${ts}.${sign(ts)}`;
}

export function validToken(token) {
  if (!token || !adminConfigured()) return false;
  const [ts, sig] = String(token).split('.');
  if (!ts || !sig || Date.now() - Number(ts) > MAX_AGE * 1000) return false;
  const a = Buffer.from(sign(ts));
  const b = Buffer.from(sig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function isAdmin() {
  const c = await cookies();
  return validToken(c.get(COOKIE)?.value);
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login');
}

// For API routes: returns a 401 Response when not logged in, otherwise null.
export async function apiGuard() {
  if (await isAdmin()) return null;
  return Response.json({ error: 'Not logged in.' }, { status: 401 });
}

export const cookieOptions = { name: COOKIE, httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: MAX_AGE };

// Simple brute-force protection: max 10 failed logins per IP per 15 minutes.
export async function loginAllowed(ip) {
  const db = redis();
  if (!db) return true;
  const n = Number(await db.get(`login:fail:${ip}`)) || 0;
  return n < 10;
}
export async function loginFailed(ip) {
  const db = redis();
  if (!db) return;
  await db.incr(`login:fail:${ip}`);
  await db.expire(`login:fail:${ip}`, 900);
}
