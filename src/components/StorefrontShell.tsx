"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

interface StorefrontShellProps {
  announcement?: string;
  children: React.ReactNode;
}

export function StorefrontShell({
  announcement,
  children,
}: StorefrontShellProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Header announcement={announcement} />
      <main className="flex-1 bg-sf-bg text-sf-ink">{children}</main>
      <Footer />
    </>
  );
}
