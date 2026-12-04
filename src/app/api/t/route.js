import { track } from '@/lib/admin/analytics';

export async function POST(req) {
  try {
    const body = JSON.parse((await req.text()) || '{}');
    if (['pv', 'hb', 'atc', 'co'].includes(body.e)) await track(req, body);
  } catch (e) { console.error('track failed', e.message); }
  return new Response(null, { status: 204 });
}
