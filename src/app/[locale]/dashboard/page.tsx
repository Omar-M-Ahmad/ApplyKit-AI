/**
 * Dashboard Page
 *
 * Purpose:
 * - Gives users a simple place to review locally saved resume versions and application kits.
 * - Prepares the product UX for future Auth + Database persistence without introducing backend complexity yet.
 */
import { ApplicationsDashboard } from "@/components/dashboard/applications-dashboard";
import type { Locale } from "@/i18n/routing";

export default async function DashboardPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <ApplicationsDashboard locale={locale} />;
}
