/**
 * Job match page.
 *
 * Collects a target job and compares it against a selected resume version with
 * server-side ATS / AI analysis when available and deterministic fallback logic.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { JobMatchWorkspace } from "@/components/job-match/job-match-workspace";
import { AppSidebarShell } from "@/components/layouts/app-sidebar-shell";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "studio");
}

export default async function JobMatchPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await getCurrentUser();

  if (!user) redirect(`/${locale}/auth?next=/${locale}/studio/job`);

  return (
    <AppSidebarShell locale={locale}>
      <JobMatchWorkspace locale={locale} />
    </AppSidebarShell>
  );
}
