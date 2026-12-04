import { CONFIG } from '@/lib/admin/config';
import { redirect } from 'next/navigation';
import { isAdmin, adminConfigured } from '@/lib/admin/auth';
import LoginForm from './LoginForm';

export const metadata = { title: 'Admin Login', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Login() {
  if (await isAdmin()) redirect('/admin');
  return (
    <div className="ad-login">
      <div className="ad-login__box">
        <div className="ad-logo">{CONFIG.adminLogo} <span>admin</span></div>
        {!adminConfigured() && <p className="ad-alert">First set the <code>ADMIN_PASSWORD</code> environment variable in Vercel (at least 10 characters) and redeploy.</p>}
        <LoginForm />
      </div>
    </div>
  );
}
