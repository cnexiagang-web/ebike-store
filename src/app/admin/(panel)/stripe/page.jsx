import { getStripeConfig, mask, stripeStatus } from '@/lib/admin/stripe-config';
import StripeForm from '@/components/admin/StripeForm';

export const metadata = { title: 'Stripe' };

export default async function StripePage() {
  const [c, st] = await Promise.all([getStripeConfig(), stripeStatus()]);
  return (
    <>
      <div className="ad-top">
        <div><h1>Stripe</h1><p>Keys and account name for payments in the shop.</p>{st.stripeName && <p>Stripe account: <strong>{st.stripeName}</strong></p>}</div>
        <span className={`ad-status ${st.live ? 'ad-status--live' : 'ad-status--off'}`}><span className="ad-status__dot" />{c.accountName ? `${c.accountName} · ` : ''}{st.label}</span>
      </div>
      <StripeForm accountName={c.accountName} secretMasked={mask(c.secretKey)} publishableMasked={mask(c.publishableKey)} source={c.source} />
    </>
  );
}
