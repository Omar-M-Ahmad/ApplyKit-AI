/**
 * Settings Page
 *
 * Purpose:
 * - Lets signed-in users update account identity and workspace preferences.
 * - Stores preferred locale and theme so the product can restore the user's preferred experience after login.
 */
import type { Metadata } from "next";
import { SettingsPanel } from "@/components/settings/settings-panel";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";
import { requireCurrentUser } from "@/lib/server/auth";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "dashboard");
}

export default async function SettingsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await requireCurrentUser();

  return <SettingsPanel locale={locale} user={user} />;
}
