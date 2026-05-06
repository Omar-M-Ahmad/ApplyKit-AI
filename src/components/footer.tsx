import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { getVisibleNavigationItems } from "@/lib/access";
import { AppLogo } from "./app-logo";

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Nav");
  const links = [
    ...getVisibleNavigationItems(null).filter((item) => item.access === "public").map((item) => ({ href: item.href, label: nav(item.key) })),
    { href: "/auth", label: nav("account") },
    { href: "/privacy", label: t("privacy") },
    { href: "/terms", label: t("terms") }
  ];

  return (
    <footer className="border-t border-border bg-card no-print">
      <div className="page-container grid gap-6 py-8 lg:grid-cols-[1.2fr_2fr]">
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
