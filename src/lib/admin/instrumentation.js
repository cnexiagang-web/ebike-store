// Records server errors (message + where) so they can be shown in the admin panel.
// Vercel Hobby keeps almost no runtime logs, so this is the only way to see why a page failed.
export async function register() {}

export async function onRequestError(err, request, context) {
  try {
    const { redis } = await import('./redis');
    const db = redis();
    if (!db) return;
    const entry = JSON.stringify({
      at: Date.now(),
      path: String(request?.path || '').slice(0, 120),
      route: context?.routePath || '',
      msg: String(err?.message || err).slice(0, 400),
      stack: String(err?.stack || '').split('\n').slice(0, 6).join('\n').slice(0, 900),
    });
    await db.lpush('errors:recent', entry);
    await db.ltrim('errors:recent', 0, 49);
  } catch {}
}
