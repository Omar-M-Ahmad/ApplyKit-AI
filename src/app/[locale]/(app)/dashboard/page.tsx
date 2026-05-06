/**
 * Dashboard Page
 *
 * Purpose:
 * - Gives signed-in users one place to review saved resume versions and application kits.
 * - Relies on the authenticated app layout for access control so the page does not duplicate session queries.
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
