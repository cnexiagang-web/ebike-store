"use client";

import Link from "next/link";
import { useState } from "react";
import { Home, Menu, ShoppingBag, X } from "lucide-react";
import { STORE_CONFIG } from "@/config/store";
import { useCart } from "@/context/CartContext";
import { CartDrawer } from "@/components/CartDrawer";

const NAV_LINKS = [
  { href: "/", label: "Hjem" },
  { href: "/shop", label: "Produkter" },
  { href: "/about", label: "Om oss" },
  { href: "/shipping-policy", label: "Frakt" },
  { href: "/return-policy", label: "Retur" },
  { href: "/contact", label: "Kontakt" },
];

interface HeaderProps {
  announcement?: string;
}

const DEFAULT_ANNOUNCEMENT = `Gratis frakt i hele Norge · Trygg betaling med Visa, Mastercard, Apple Pay & Google Pay · ${STORE_CONFIG.returns.returnWindowDays} dagers åpent kjøp`;

export function Header({ announcement }: HeaderProps) {
  const { itemCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        {/* Top compliance & trust strip (editable from /admin/settings) */}
        <div className="bg-slate-950 px-4 py-2 text-center text-xs text-slate-200">
          <span>{announcement || DEFAULT_ANNOUNCEMENT}</span>
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-sm">
              <Home className="h-5 w-5" />
            </span>
            <span>{STORE_CONFIG.brandName}</span>
          </Link>

          {/* Desktop nav */}
          <nav
            aria-label="Hovedmeny"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-700 transition-colors hover:text-emerald-700"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-sm transition-all hover:border-emerald-600 hover:text-emerald-700"
              aria-label="Åpne handlekurv"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Handlekurv</span>
              {itemCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-xs font-semibold text-white">
                  {itemCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-700 md:hidden"
              aria-label={mobileOpen ? "Lukk meny" : "Åpne meny"}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <nav
            aria-label="Mobilmeny"
            className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col space-y-1.5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-emerald-700"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/cart"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-emerald-700 hover:bg-emerald-50"
              >
                Gå til handlekurv ({itemCount})
              </Link>
            </div>
          </nav>
        )}
      </header>

      <CartDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
