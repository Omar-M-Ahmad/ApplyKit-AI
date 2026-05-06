"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AccountMenu, type AccountUserSummary } from "@/components/auth/account-menu";
import type { Locale } from "@/i18n/routing";
import { Link, usePathname } from "@/i18n/routing";
import { cn } from "@/lib/utils";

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
  const [user, setUser] = useState<AccountUserSummary | null>(initialUser);
  const pathname = normalizePathname(usePathname());

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (initialUser) return;

    let mounted = true;

    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => {
        if (mounted) setUser(data.user || null);
      })
      .catch(() => {
        if (mounted) setUser(null);
      });

    return () => {
      mounted = false;
    };
  }, [initialUser]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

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
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                locale={locale}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="mt-2 grid gap-2 border-t border-border pt-3">
            {user ? (
              <AccountMenu locale={locale} user={user} compact />
            ) : (
              <Link
                href="/auth"
                locale={locale}
                className="rounded-xl border border-border bg-background px-3 py-2.5 text-center text-sm font-medium transition hover:bg-secondary"
              >
                {accountLabel}
              </Link>
            )}
          </div>
        </nav>
      </div>
    </div>
  );
}

function normalizePathname(pathname: string) {
  return pathname.replace(/^\/(ar|en)(?=\/|$)/, "") || "/";
}
