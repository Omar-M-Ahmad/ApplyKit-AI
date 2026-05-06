import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/routing";
import { appShellCopy } from "@/lib/copy";
import { getCurrentUser } from "@/lib/server/auth";
import { pick } from "@/lib/types";
import { AppShellClient, type AppNavigationItem } from "./app-shell-client";

interface AuthenticatedLayoutProps {
  children: ReactNode;
  locale: Locale;
}

const appNavigationConfig = [
  { href: "/dashboard", key: "dashboard", icon: "dashboard" },
  { href: "/studio", key: "studio", icon: "studio" },
  { href: "/studio/job", key: "jobDetails", icon: "target" },
  { href: "/studio/versions", key: "versions", icon: "versions" },
  { href: "/billing", key: "billing", icon: "billing" },
  { href: "/settings", key: "settings", icon: "settings" }
] as const;

/**
 * AuthenticatedLayout
 *
 * Purpose:
 * - Protects all authenticated app pages at the layout boundary.
 * - Keeps one stable shell for dashboard, Studio, billing, versions, job matching, and settings.
 * - Delegates active-link and mobile sidebar interaction to a client shell without duplicating layouts.
 */
export async function AuthenticatedLayout({ children, locale }: AuthenticatedLayoutProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/auth?next=/${locale}/dashboard`);
  }

  const navigation: AppNavigationItem[] = appNavigationConfig.map((item) => ({
    href: item.href,
    icon: item.icon,
    label: pick(locale, appShellCopy[item.key])
  }));

  return (
    <AppShellClient
      locale={locale}
      user={{ name: user.name, email: user.email, role: user.role, plan: user.plan }}
      navigation={navigation}
      workspaceLabel={pick(locale, appShellCopy.workspace)}
      logoTitle={pick(locale, appShellCopy.title)}
      logoSubtitle={pick(locale, appShellCopy.subtitle)}
      signedInLabel={pick(locale, appShellCopy.signedIn)}
      navigationLabel={pick(locale, appShellCopy.navigation)}
      languageLabel={pick(locale, appShellCopy.language)}
      themeLabel={pick(locale, appShellCopy.theme)}
      openSidebarLabel={pick(locale, appShellCopy.openSidebar)}
      closeSidebarLabel={pick(locale, appShellCopy.closeSidebar)}
      loadingLabel={pick(locale, appShellCopy.loading)}
    >
      {children}
    </AppShellClient>
  );
}
