import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import type { Locale } from "@/i18n/routing";

/**
 * GuestLayout
 *
 * Purpose:
 * - Wraps public marketing, pricing, templates, FAQ, and authentication pages.
 * - Keeps the guest experience focused on product discovery and account entry.
 * - Stays DB-light except for the Navbar account check.
 */
export default async function GuestLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;

  return (
    <>
      <Navbar locale={locale} />
      {children}
      <Footer locale={locale} />
    </>
  );
}
