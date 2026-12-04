import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { STORE_CONFIG } from "@/config/store";
import { CartProvider } from "@/context/CartContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(STORE_CONFIG.siteUrl),
  title: {
    default: `${STORE_CONFIG.brandName} | Hvitevarer, kjøkkenutstyr og smarthus i Norge`,
    template: `%s | ${STORE_CONFIG.brandName}`,
  },
  description:
    "Kjøp hvitevarer, kjøkkenmaskiner, kaffemaskiner, støvsugere, inneklima og smarthus i Norge med gratis levering, 30 dagers returrett og trygg betaling ved levering (COD).",
  verification: STORE_CONFIG.googleSiteVerification
    ? { google: STORE_CONFIG.googleSiteVerification }
    : undefined,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={STORE_CONFIG.language}>
      <body className={`${inter.className} flex min-h-screen flex-col`}>
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
