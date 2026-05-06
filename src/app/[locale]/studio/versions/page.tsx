/**
 * Resume versions page.
 *
 * Moves version management out of the dashboard so the dashboard remains light
 * and the user has a focused place for edit/delete/duplicate operations.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppSidebarShell } from "@/components/layouts/app-sidebar-shell";
import { ResumeVersionsManager } from "@/components/versions/resume-versions-manager";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "dashboard");
}

export default async function ResumeVersionsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await getCurrentUser();

  if (!user) redirect(`/${locale}/auth?next=/${locale}/studio/versions`);

  return (
    <AppSidebarShell locale={locale}>
      <ResumeVersionsManager locale={locale} />
    </AppSidebarShell>
  );
}
