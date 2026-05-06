"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AccountMenu, type AccountUserSummary } from "@/components/auth/account-menu";
import type { Locale } from "@/i18n/routing";
import { Link, usePathname } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import { isAppRoutePath } from "./nav-links";

export interface MobileNavItem {
  href: string;
  label: string;
}

interface MobileNavbarProps {
  locale: Locale;
  items: MobileNavItem[];
  startLabel: string;
  accountLabel: string;
  menuLabel: string;
  closeLabel: string;
  initialUser?: AccountUserSummary | null;
}

export function MobileNavbar({ locale, items, startLabel, accountLabel, menuLabel, closeLabel, initialUser = null }: MobileNavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const isAppRoute = isAppRoutePath(pathname);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

  if (isAppRoute) return null;

  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-lg bg-secondary text-secondary-foreground transition hover:bg-accent"
        aria-label={isOpen ? closeLabel : menuLabel}
        aria-expanded={isOpen}
        aria-controls="mobile-navigation"
        onClick={() => setIsOpen((current) => !current)}
      >
        {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
      </button>

      <div
        id="mobile-navigation"
        className={cn(
          "absolute inset-x-4 top-19.5 origin-top rounded-2xl border border-border bg-card/98 p-3 shadow-2xl backdrop-blur-xl transition duration-150 sm:inset-s-auto sm:inset-e-6 sm:w-95",
          isOpen ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0"
        )}
      >
        <nav className="grid gap-1" aria-label="Mobile navigation">
          {items.map((item) => {
            const normalizedPath = pathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
            const active = item.href === "/" ? normalizedPath === "/" : normalizedPath === item.href || normalizedPath.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                locale={locale}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="mt-2 grid gap-2 border-t border-border pt-3">
            {initialUser ? (
              <AccountMenu locale={locale} user={initialUser} compact />
            ) : (
              <Link
                href="/auth"
                locale={locale}
                className="rounded-xl border border-border bg-background px-3 py-2.5 text-center text-sm font-medium transition hover:bg-secondary"
              >
                {accountLabel}
              </Link>
            )}
            {initialUser && (
              <Link
                href="/studio"
                locale={locale}
                className="rounded-xl bg-primary px-3 py-2.5 text-center text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
              >
                {startLabel}
              </Link>
            )}
          </div>
        </nav>
      </div>
    </div>
  );
}
