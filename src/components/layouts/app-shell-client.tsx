"use client";

import { AppLogo } from "@/components/app-logo";
import type { AccountUserSummary } from "@/components/auth/account-menu";
import { AccountMenu } from "@/components/auth/account-menu";
import { LanguageSwitch } from "@/components/language-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Locale } from "@/i18n/routing";
import { Link, usePathname } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { CreditCard, FileText, LayoutDashboard, Menu, Settings, Sparkles, Target, X, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { RouteTransitionGuard } from "./route-transition-guard";

export type AppNavigationIcon = "dashboard" | "studio" | "target" | "versions" | "billing" | "settings";

export interface AppNavigationItem {
  href: string;
  label: string;
  icon: AppNavigationIcon;
}

const navigationIcons: Record<AppNavigationIcon, LucideIcon> = {
  dashboard: LayoutDashboard,
  studio: Sparkles,
  target: Target,
  versions: FileText,
  billing: CreditCard,
  settings: Settings
};

interface AppShellClientProps {
  children: ReactNode;
  locale: Locale;
  user: AccountUserSummary;
  navigation: AppNavigationItem[];
  logoTitle: string;
  logoSubtitle: string;
  workspaceLabel: string;
  signedInLabel: string;
  navigationLabel: string;
  languageLabel: string;
  themeLabel: string;
  openSidebarLabel: string;
  closeSidebarLabel: string;
  loadingLabel: string;
}

/**
 * AppShellClient
 *
 * Purpose:
 * - Keeps the authenticated app shell stable while only the page content changes.
 * - Uses a real collapsible sidebar on small screens instead of moving app navigation into the top bar.
 * - Highlights the active app route for faster orientation.
 */
export function AppShellClient({ children, locale, user, navigation, logoTitle, logoSubtitle, workspaceLabel, signedInLabel, navigationLabel, languageLabel, themeLabel, openSidebarLabel, closeSidebarLabel, loadingLabel }: AppShellClientProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsSidebarOpen(false);
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <div className="min-h-screen bg-secondary/35">
      <RouteTransitionGuard label={loadingLabel} />

      <div
        className={cn(
          "fixed inset-0 z-40 bg-foreground/35 opacity-0 backdrop-blur-sm transition lg:hidden",
          isSidebarOpen ? "pointer-events-auto opacity-100" : "pointer-events-none"
        )}
        onClick={() => setIsSidebarOpen(false)}
      />

      <aside
        className={cn(
          "fixed inset-y-0 z-50 flex w-72 flex-col overflow-y-auto border-e border-border bg-card/95 px-4 py-5 shadow-2xl backdrop-blur-xl transition duration-200 lg:z-30 lg:translate-x-0 lg:shadow-sm ltr:left-0 rtl:right-0",
          isSidebarOpen ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full"
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <AppLogo locale={locale} />
          <button type="button" className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-xl bg-secondary lg:hidden" aria-label={closeSidebarLabel} onClick={() => setIsSidebarOpen(false)}>
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-8 rounded-3xl border border-border bg-background p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">{workspaceLabel}</p>
          <h2 className="mt-2 text-lg font-extrabold leading-snug">{logoTitle}</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{logoSubtitle}</p>
        </div>

        <nav className="mt-5 grid gap-1" aria-label={navigationLabel}>
          {navigation.map((item) => (
            <AppSidebarLink key={item.href} item={item} locale={locale} pathname={pathname} />
          ))}
        </nav>
      </aside>

      <div className="lg:ps-72">
        <header className="sticky top-0 z-30 border-b border-border/80 bg-background/90 backdrop-blur-xl">
          <div className="mx-auto flex min-h-18 w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button type="button" className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary lg:hidden" aria-label={openSidebarLabel} onClick={() => setIsSidebarOpen(true)}>
                <Menu className="h-4 w-4" />
              </button>
              <div className="min-w-0">
                <p className="hidden text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground sm:block">{signedInLabel}</p>
                <p className="truncate text-sm font-bold">{user.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSwitch label={languageLabel} />
              <ThemeToggle label={themeLabel} />
              <AccountMenu locale={locale} user={user} />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}

function AppSidebarLink({ item, locale, pathname }: { item: AppNavigationItem; locale: Locale; pathname: string }) {
  const activePath = normalizePathname(pathname);
  const isActive = item.href === "/studio" ? activePath === item.href : activePath === item.href || activePath.startsWith(`${item.href}/`);
  const Icon = navigationIcons[item.icon];

  return (
    <Link
      href={item.href}
      locale={locale}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition",
        isActive ? "bg-primary text-primary-foreground shadow-lg shadow-primary/15" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
      )}
    >
      <span className={cn("flex h-9 w-9 items-center justify-center rounded-xl transition", isActive ? "bg-primary-foreground/15 text-primary-foreground" : "bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground")}>
        <Icon className="h-4 w-4" />
      </span>
      {item.label}
    </Link>
  );
}

function normalizePathname(pathname: string) {
  return pathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
}
