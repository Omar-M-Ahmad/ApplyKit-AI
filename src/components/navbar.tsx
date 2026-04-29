import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { AppLogo } from "./app-logo";
import { LanguageSwitch } from "./language-switch";
import { ThemeToggle } from "./theme-toggle";
import { AuthStatus } from "./auth/auth-status";
import { MobileNavbar } from "./mobile-navbar";

const navItems = [
  { href: "/", key: "home" },
  { href: "/studio", key: "studio" },
  { href: "/templates", key: "templates" },
  { href: "/dashboard", key: "dashboard" },
  { href: "/pricing", key: "pricing" },
  { href: "/results", key: "results" },
  { href: "/faq", key: "faq" }
] as const;

export async function Navbar({ locale }: { locale: Locale }) {
  const t = await getTranslations("Nav");

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/88 backdrop-blur-xl no-print">
      <div className="relative mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <AppLogo locale={locale} />

        <nav className="hidden items-center gap-1 rounded-full border border-border bg-card p-1 shadow-sm lg:flex">
          {navItems.map((item) => (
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

        <div className="flex items-center gap-2">
          <LanguageSwitch label={t("language")} />
          <ThemeToggle label={t("theme")} />
          <AuthStatus locale={locale} />
          <Link
            href="/studio"
            locale={locale}
            className="hidden h-8 items-center rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground transition hover:bg-primary/90 sm:flex"
          >
            {t("start")}
          </Link>
          <MobileNavbar
            locale={locale}
            items={navItems.map((item) => ({ href: item.href, label: t(item.key) }))}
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
