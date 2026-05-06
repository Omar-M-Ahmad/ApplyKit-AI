"use client";

import type { Locale } from "@/i18n/routing";
import { Link, usePathname } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export interface GuestNavItem {
  href: string;
  label: string;
}

/**
 * GuestNavLinks
 *
 * Purpose:
 * - Highlights the active public route without forcing marketing pages to read auth state from the database.
 */
export function GuestNavLinks({ locale, items }: { locale: Locale; items: GuestNavItem[] }) {
  const pathname = normalizePathname(usePathname());

  return (
    <nav className="hidden min-w-0 max-w-155 items-center justify-center gap-2 overflow-hidden rounded-lg bg-card px-5 py-2 shadow-md dark:shadow-slate-800 lg:flex">
      {items.map((item) => {
        const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            locale={locale}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition 2xl:px-3 2xl:text-sm",
              isActive ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function normalizePathname(pathname: string) {
  return pathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
}
