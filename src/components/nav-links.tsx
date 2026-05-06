"use client";

import { Link, usePathname } from "@/i18n/routing";
import type { Locale } from "@/i18n/routing";
import type { NavigationItem } from "@/lib/access";
import { cn } from "@/lib/utils";

interface PublicNavLinksProps {
  locale: Locale;
  items: Array<Pick<NavigationItem, "href"> & { label: string }>;
}

const appRoutePrefixes = ["/dashboard", "/studio", "/billing", "/settings", "/profile"];

export function isAppRoutePath(pathname: string) {
  const normalized = pathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
  return appRoutePrefixes.some((prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`));
}

function normalizePath(pathname: string) {
  return pathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
}

function isActivePath(pathname: string, href: string) {
  const current = normalizePath(pathname);
  if (href === "/") return current === "/";
  return current === href || current.startsWith(`${href}/`);
}

export function PublicNavLinks({ locale, items }: PublicNavLinksProps) {
  const pathname = usePathname();

  if (isAppRoutePath(pathname)) return null;

  return (
    <nav className="hidden min-w-0 max-w-160 items-center justify-center gap-2 overflow-hidden rounded-lg bg-card px-5 py-2 shadow-md dark:shadow-slate-800 lg:flex" aria-label="Primary navigation">
      {items.map((item) => {
        const active = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            locale={locale}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap rounded-lg px-2.5 py-1.5 text-sm font-semibold transition 2xl:px-3",
              active ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
