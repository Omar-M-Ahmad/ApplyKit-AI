/**
 * Dashboard Page
 *
 * Purpose:
 * - Gives signed-in users one place to review saved resume versions and application kits.
 * - Keeps dashboard data account-scoped so local browser drafts do not look like cloud-saved records.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ApplicationsDashboard } from "@/components/dashboard/applications-dashboard";
import { AppSidebarShell } from "@/components/layouts/app-sidebar-shell";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "dashboard");
}

export default async function DashboardPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/auth`);
  }

  return (
    <AppSidebarShell locale={locale}>
      <ApplicationsDashboard locale={locale} />
    </AppSidebarShell>
  );
}
