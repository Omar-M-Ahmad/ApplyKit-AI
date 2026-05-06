/**
 * Profile Page
 *
 * Purpose:
 * - Friendly alias for the account settings screen from the account dropdown.
 * - Keeps the profile URL available while sharing the same clean settings component.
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

export default async function ProfilePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const user = await requireCurrentUser();

  return <SettingsPanel locale={locale} user={user} />;
}
