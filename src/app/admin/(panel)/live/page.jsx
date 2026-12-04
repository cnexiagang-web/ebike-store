import LiveView from '@/components/admin/LiveView';
import { liveVisitors } from '@/lib/admin/analytics';
export const metadata = { title: 'Live' };
export default async function Live() {
  return (
    <>
      <div className="ad-top"><div><h1>Live visitors</h1><p>Who is in the shop right now and which page they have open (last 2–3 minutes, refreshed every 15 seconds).</p></div></div>
      <LiveView initial={await liveVisitors()} />
    </>
  );
}
