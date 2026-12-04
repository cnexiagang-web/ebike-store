import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { STORE_CONFIG } from "@/config/store";
import { CartProvider } from "@/context/CartContext";
import { StorefrontShell } from "@/components/StorefrontShell";
import Tracker from "@/components/admin/Tracker";
import { getSettings } from "@/lib/admin/settings";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(STORE_CONFIG.siteUrl),
  title: {
    default: `${STORE_CONFIG.brandName} | Hvitevarer, kjøkkenutstyr og smarthus i Norge`,
    template: `%s | ${STORE_CONFIG.brandName}`,
  },
  description:
    "Kjøp hvitevarer, kjøkkenmaskiner, kaffemaskiner, støvsugere, inneklima og smarthus i Norge med gratis levering, 30 dagers returrett og sikker betaling med Visa, Mastercard, Apple Pay og Google Pay.",
  verification: STORE_CONFIG.googleSiteVerification
    ? { google: STORE_CONFIG.googleSiteVerification }
    : undefined,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings().catch(() => null);
  const announcement =
    typeof settings?.announcement === "string" && settings.announcement.trim()
      ? settings.announcement.trim()
      : undefined;

  return (
    <html lang={STORE_CONFIG.language}>
      <body className={`${inter.className} flex min-h-screen flex-col`}>
        <CartProvider>
          <StorefrontShell announcement={announcement}>
            {children}
          </StorefrontShell>
        </CartProvider>
        <Tracker />
      </body>
    </html>
  );
}
