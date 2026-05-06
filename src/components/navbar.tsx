import type { Locale } from "@/i18n/routing";
import { getVisibleNavigationItems } from "@/lib/access";
import { PublicNavLinks } from "./nav-links";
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
  const visibleItems = getVisibleNavigationItems(null);
  const desktopItems = visibleItems.filter((item) => item.access === "public" && item.key !== "billing");

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/88 backdrop-blur-xl no-print">
      <div className="page-container relative flex min-h-18 items-center justify-between gap-3">
        <AppLogo locale={locale} />

        <PublicNavLinks
          locale={locale}
          items={desktopItems.map((item) => ({ href: item.href, label: t(item.key) }))}
        />

        <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguageSwitch label={t("language")} />
          <ThemeToggle label={t("theme")} />
          <div className="hidden lg:block">
            <AuthStatus locale={locale} />
          </div>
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
            initialUser={null}
          />
        </div>
      </div>
    </header>
  );
}
