import type { ReactNode } from "react";
import { BriefcaseBusiness, CreditCard, LayoutDashboard, Settings, Sparkles } from "lucide-react";
import { redirect } from "next/navigation";
import { AccountMenu } from "@/components/auth/account-menu";
import { AppLogo } from "@/components/app-logo";
import { LanguageSwitch } from "@/components/language-switch";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { appShellCopy } from "@/lib/copy";
import { getCurrentUser } from "@/lib/server/auth";
import { pick } from "@/lib/types";

interface AuthenticatedLayoutProps {
  children: ReactNode;
  locale: Locale;
}

const appNavigation = [
  { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/studio", key: "studio", icon: Sparkles },
  { href: "/billing", key: "billing", icon: CreditCard },
  { href: "/settings", key: "settings", icon: Settings }
] as const;

/**
 * AuthenticatedLayout
 *
 * Purpose:
 * - Provides the signed-in application shell separate from the public guest layout.
 * - Protects all nested account pages with a server-side session check.
 * - Keeps dashboard, Studio, billing, templates, and settings navigation consistent.
 */
export async function AuthenticatedLayout({ children, locale }: AuthenticatedLayoutProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect(`/${locale}/auth?next=/${locale}/dashboard`);
  }

  return (
    <div className="min-h-screen bg-secondary/35">
      <aside className="fixed inset-y-0 hidden w-72 border-e border-border bg-card/95 px-4 py-5 shadow-sm backdrop-blur-xl lg:block">
        <AppLogo locale={locale} />

        <div className="mt-8 rounded-3xl border border-border bg-background p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BriefcaseBusiness className="h-5 w-5" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">{pick(locale, appShellCopy.workspace)}</p>
          <h2 className="mt-2 text-lg font-extrabold leading-snug">{pick(locale, appShellCopy.title)}</h2>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">{pick(locale, appShellCopy.subtitle)}</p>
        </div>

        <nav className="mt-5 grid gap-1" aria-label={pick(locale, appShellCopy.navigation)}>
          {appNavigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} locale={locale} className="group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-4 w-4" />
                </span>
                {pick(locale, appShellCopy[item.key])}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="lg:ps-72">
        <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-xl">
          <div className="flex min-h-18 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="lg:hidden">
              <AppLogo locale={locale} />
            </div>
            <div className="hidden min-w-0 lg:block">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">{pick(locale, appShellCopy.signedIn)}</p>
              <p className="truncate text-sm font-bold">{user.name}</p>
            </div>
            <div className="flex items-center gap-2">
              <LanguageSwitch label={pick(locale, appShellCopy.language)} />
              <ThemeToggle label={pick(locale, appShellCopy.theme)} />
              <AccountMenu locale={locale} user={{ name: user.name, email: user.email, role: user.role, plan: user.plan }} />
            </div>
          </div>
          <nav className="flex gap-2 overflow-x-auto border-t border-border px-4 py-2 lg:hidden" aria-label={pick(locale, appShellCopy.navigation)}>
            {appNavigation.map((item) => (
              <Link key={item.href} href={item.href} locale={locale} className="shrink-0 rounded-full bg-secondary px-3 py-2 text-xs font-semibold text-muted-foreground transition hover:bg-primary hover:text-primary-foreground">
                {pick(locale, appShellCopy[item.key])}
              </Link>
            ))}
          </nav>
        </header>

        <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
