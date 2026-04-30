import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { getVisibleNavigationItems } from "@/lib/access";
import { getCurrentUser } from "@/lib/server/auth";
import { AppLogo } from "./app-logo";
import { AuthStatus } from "./auth/auth-status";
import { LanguageSwitch } from "./language-switch";
import { MobileNavbar } from "./mobile-navbar";
import { ThemeToggle } from "./theme-toggle";

/**
 * Main site navigation.
 *
 * Account-only links are still available in the mobile menu and account area,
 * while the desktop pill keeps only the primary product pages to prevent
 * crowding when the user is signed in on medium-wide screens.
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

        <nav className="hidden min-w-0 max-w-155 flex-1 items-center justify-center gap-0.5 overflow-hidden rounded-full border border-border bg-card p-1 shadow-sm lg:flex">
          {desktopItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              locale={locale}
              className="whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground 2xl:px-3 2xl:text-sm"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitch label={t("language")} />
          <ThemeToggle label={t("theme")} />
          <div className="hidden lg:block">
            <AuthStatus locale={locale} initialUser={user ? { name: user.name, email: user.email, role: user.role, plan: user.plan } : null} />
          </div>
          <Link
            href="/studio"
            locale={locale}
            className="hidden h-8 shrink-0 items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition hover:bg-primary/90 2xl:flex"
          >
            {t("start")}
          </Link>
          <MobileNavbar
            locale={locale}
            items={visibleItems.map((item) => ({ href: item.href, label: t(item.key) }))}
            startLabel={t("start")}
            accountLabel={t("account")}
            menuLabel={t("openMenu")}
            closeLabel={t("closeMenu")}
            initialUser={user ? { name: user.name, email: user.email, role: user.role, plan: user.plan } : null}
          />
        </div>
      </div>
    </header>
  );
}
