import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { AppLogo } from "./app-logo";

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Nav");

  const links = [
    { href: "/", label: nav("home") },
    { href: "/studio", label: nav("studio") },
    { href: "/templates", label: nav("templates") },
    { href: "/dashboard", label: nav("dashboard") },
    { href: "/pricing", label: nav("pricing") },
    { href: "/results", label: nav("results") },
    { href: "/auth", label: nav("account") },
    { href: "/privacy", label: t("privacy") },
    { href: "/terms", label: t("terms") }
  ];

  return (
    <footer className="border-t border-border bg-card no-print">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1.2fr_2fr] lg:px-8">
        <div className="space-y-3">
          <AppLogo locale={locale} />
          <p className="max-w-sm text-sm leading-6 text-muted-foreground">{t("description")}</p>
          <p className="text-xs text-muted-foreground">{t("copyright")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          {links.map((link) => (
            <Link key={link.href} href={link.href} locale={locale} className="text-sm text-muted-foreground transition hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
