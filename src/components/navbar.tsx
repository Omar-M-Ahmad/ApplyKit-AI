import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { getVisibleNavigationItems } from "@/lib/access";
import { getCurrentUser } from "@/lib/server/auth";
import { getTranslations } from "next-intl/server";
import { AppLogo } from "./app-logo";
import { AuthStatus } from "./auth/auth-status";
import { LanguageSwitch } from "./language-switch";
import { MobileNavbar } from "./mobile-navbar";
import { ThemeToggle } from "./theme-toggle";

/**
 * Main site navigation.
 *
 * Account-only links stay hidden from guests to keep product permissions clear.
 * The Studio entry is available only after authentication because it owns saved
 * application workflow state, ATS data, and account-specific resume versions.
 */
export async function Navbar({ locale }: { locale: Locale }) {
  const t = await getTranslations("Nav");
  const user = await getCurrentUser();
  const visibleItems = getVisibleNavigationItems(user);
  const desktopItems = visibleItems.filter((item) => item.key !== "billing");

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/88 backdrop-blur-xl no-print">
      <div className="relative mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <AppLogo locale={locale} />

        <nav className="hidden min-w-0 max-w-155 items-center justify-center gap-2 overflow-hidden rounded-lg bg-card py-2 px-5 shadow-md dark:shadow-slate-800 lg:flex">
          {desktopItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              locale={locale}
              className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground 2xl:px-3 2xl:text-sm"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitch label={t("language")} />
          <ThemeToggle label={t("theme")} />
          <div className="hidden lg:block">
            <AuthStatus
              locale={locale}
              initialUser={
                user
                  ? {
                      name: user.name,
                      email: user.email,
                      role: user.role,
                      plan: user.plan,
                    }
                  : null
              }
            />
          </div>
          {user && (
            <Link
              href="/studio"
              locale={locale}
              className="hidden h-8 shrink-0 items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition hover:bg-primary/90 2xl:flex"
            >
              {t("start")}
            </Link>
          )}
          <MobileNavbar
            locale={locale}
            items={visibleItems.map((item) => ({
              href: item.href,
              label: t(item.key),
            }))}
            startLabel={t("start")}
            accountLabel={t("account")}
            menuLabel={t("openMenu")}
            closeLabel={t("closeMenu")}
            initialUser={
              user
                ? {
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    plan: user.plan,
                  }
                : null
            }
          />
        </div>
      </div>
    </header>
  );
}
