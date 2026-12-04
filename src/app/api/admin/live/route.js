import { apiGuard } from '@/lib/admin/auth';
import { liveVisitors } from '@/lib/admin/analytics';

export const dynamic = 'force-dynamic';
export async function GET() {
  const denied = await apiGuard(); if (denied) return denied;
  return Response.json({ visitors: await liveVisitors(), at: Date.now() });
}
