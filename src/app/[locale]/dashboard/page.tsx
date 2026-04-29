/**
 * Dashboard Page
 *
 * Purpose:
 * - Gives users a simple place to review saved resume versions and application kits.
 * - Loads account-backed database data when the user is signed in and falls back to localStorage otherwise.
 */
import type { Metadata } from "next";
import { ApplicationsDashboard } from "@/components/dashboard/applications-dashboard";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";


export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "dashboard");
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <ApplicationsDashboard locale={locale} />;
}
