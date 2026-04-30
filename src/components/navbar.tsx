import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { getVisibleNavigationItems } from "@/lib/access";
import { getCurrentUser } from "@/lib/server/auth";
import { AppLogo } from "./app-logo";
import { LanguageSwitch } from "./language-switch";
import { ThemeToggle } from "./theme-toggle";
import { AuthStatus } from "./auth/auth-status";
import { MobileNavbar } from "./mobile-navbar";

/**
 * Main site navigation.
 *
 * Server-side access filtering keeps account-only links hidden for guests while
 * preserving a simple public marketing navigation for first-time visitors.
 */
export async function Navbar({ locale }: { locale: Locale }) {
  const t = await getTranslations("Nav");
  const user = await getCurrentUser();
  const visibleItems = getVisibleNavigationItems(user);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/88 backdrop-blur-xl no-print">
      <div className="relative mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <AppLogo locale={locale} />

        <nav className="hidden min-w-0 items-center gap-1 rounded-full border border-border bg-card p-1 shadow-sm xl:flex" aria-label="Main navigation">
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              locale={locale}
              className="rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitch label={t("language")} />
          <ThemeToggle label={t("theme")} />
          <div className="hidden xl:block">
            <AuthStatus locale={locale} initialUser={user ? { name: user.name, email: user.email, role: user.role, plan: user.plan } : null} />
          </div>
          <Link
            href="/studio"
            locale={locale}
            className="hidden h-8 items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition hover:bg-primary/90 xl:flex"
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
          />
        </div>
      </div>
    </header>
  );
}
