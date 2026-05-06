/**
 * Password settings page.
 *
 * Keeps password changes isolated from profile preferences to reduce accidental
 * account changes and keep the settings experience easier to scan.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppSidebarShell } from "@/components/layouts/app-sidebar-shell";
import { PasswordPanel } from "@/components/settings/password-panel";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "dashboard");
}

export default async function PasswordSettingsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await getCurrentUser();

  if (!user) redirect(`/${locale}/auth?next=/${locale}/settings/password`);

  return (
    <AppSidebarShell locale={locale}>
      <PasswordPanel locale={locale} />
    </AppSidebarShell>
  );
}
