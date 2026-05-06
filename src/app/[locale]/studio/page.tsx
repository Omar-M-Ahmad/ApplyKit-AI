/**
 * AI Studio Page
 *
 * Purpose:
 * - Hosts the authenticated guided CV interview, contextual AI chat, live preview, ATS review, and export actions.
 * - Protects the workspace so guest users do not access saved application data or role-specific tools.
 * - Keeps the two-column workspace layout stable across LTR and RTL locales.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppSidebarShell } from "@/components/layouts/app-sidebar-shell";
import { StudioWorkspace } from "@/components/studio/studio-workspace";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "studio");
}

export default async function StudioPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/auth?next=/${locale}/studio`);
  }

  return (
    <AppSidebarShell locale={locale}>
      <StudioWorkspace locale={locale} />
    </AppSidebarShell>
  );
}
