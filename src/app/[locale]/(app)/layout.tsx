import type { ReactNode } from "react";
import { AuthenticatedLayout } from "@/components/layouts/authenticated-layout";
import type { Locale } from "@/i18n/routing";

export default async function AppLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  return <AuthenticatedLayout locale={locale}>{children}</AuthenticatedLayout>;
}
