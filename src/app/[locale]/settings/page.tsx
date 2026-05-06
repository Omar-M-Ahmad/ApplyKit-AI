/**
 * Account settings page.
 *
 * Lets the signed-in user update identity fields explicitly and autosave
 * workspace preferences such as language and light/dark mode.
 */
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppSidebarShell } from "@/components/layouts/app-sidebar-shell";
import { SettingsPanel } from "@/components/settings/settings-panel";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/server/auth";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "dashboard");
}

export default async function SettingsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await getCurrentUser();

  if (!user) redirect(`/${locale}/auth?next=/${locale}/settings`);

  return (
    <AppSidebarShell locale={locale}>
      <SettingsPanel
        locale={locale}
        initialUser={{
          name: user.name,
          email: user.email,
          preferredLocale: user.preferredLocale || locale,
          preferredTheme: user.preferredTheme || "system"
        }}
      />
    </AppSidebarShell>
  );
}
