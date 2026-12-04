import { CONFIG } from '@/lib/admin/config';
import { getSettings, DEFAULT_SETTINGS } from '@/lib/admin/settings';
import { hasDb } from '@/lib/admin/redis';
import { getStripeConfig } from '@/lib/admin/stripe-config';
import SettingsForm from '@/components/admin/SettingsForm';

export const metadata = { title: 'Settings' };

export default async function Settings() {
  const s = await getSettings();
  const sc = await getStripeConfig();
  const env = {
    Database: hasDb(), 'Stripe Secret Key': !!sc.secretKey, 'Stripe Publishable Key': !!sc.publishableKey,
    'Resend (emails)': !!process.env.RESEND_API_KEY, 'Admin password': !!process.env.ADMIN_PASSWORD,
  };
  return (
    <>
      <div className="ad-top"><div><h1>Settings</h1><p>Texts, shipping costs, emails and tracking. Changes apply instantly to the shop, checkout and Google feed.</p></div></div>
      <div className="ad-cols ad-cols--21">
        <SettingsForm initial={s} defaults={DEFAULT_SETTINGS} />
        <div className="ad-grid">
          <div className="ad-card">
            <h2>Connections</h2>
            <ul className="ad-list">{Object.entries(env).map(([k, v]) => <li key={k}><span>{k}</span>{v ? <span className="ad-badge ad-badge--good">connected</span> : <span className="ad-badge ad-badge--bad">missing</span>}</li>)}</ul>
            <p className="ad-help">Keys and passwords are managed in Vercel → your project → Settings → Environment Variables, not here.</p>
          </div>
          <div className="ad-card">
            <h2>Quick links</h2>
            <ul className="ad-list">
              {CONFIG.vercelProjectUrl && <li><a href={CONFIG.vercelProjectUrl} target="_blank" rel="noreferrer">Vercel project ↗</a></li>}
                            <li><a href="https://resend.com/emails" target="_blank" rel="noreferrer">Resend – sent emails ↗</a></li>
              {CONFIG.merchantCenterUrl && <li><a href={CONFIG.merchantCenterUrl} target="_blank" rel="noreferrer">Google Merchant Center ↗</a></li>}
              {CONFIG.googleAdsUrl && <li><a href={CONFIG.googleAdsUrl} target="_blank" rel="noreferrer">Google Ads ↗</a></li>}
              <li><a href="/feed.xml" target="_blank" rel="noreferrer">Product feed (feed.xml) ↗</a></li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
