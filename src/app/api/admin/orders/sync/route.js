import { apiGuard } from '@/lib/admin/auth';
import { syncOrders } from '@/lib/admin/orders';

export async function POST() {
  const denied = await apiGuard(); if (denied) return denied;
  try { return Response.json(await syncOrders({ force: true, max: 1000 })); }
  catch (e) { return Response.json({ error: e.message }, { status: 500 }); }
}
