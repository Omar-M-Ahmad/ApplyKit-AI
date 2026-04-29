/**
 * Auth Page
 *
 * Purpose:
 * - Provides the account entry point for Phase 5B.
 * - Lets users create an account or sign in before syncing resume versions to the database.
 */
import type { Metadata } from "next";
import { AuthCard } from "@/components/auth/auth-card";
import type { Locale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";


export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return buildPageMetadata(locale, "auth");
}

export default async function AuthPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <AuthCard locale={locale} />;
}
