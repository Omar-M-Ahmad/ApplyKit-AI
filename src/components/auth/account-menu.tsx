"use client";

import { LayoutDashboard, LogOut, Sparkles, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { authStatusCopy, dashboardCopy } from "@/lib/copy";
import { pick } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface AccountUserSummary {
  name: string;
  email: string;
  role?: string;
  plan?: string;
}

interface AccountMenuProps {
  locale: Locale;
  user: AccountUserSummary;
  compact?: boolean;
  onLogout?: () => void | Promise<void>;
}

export function AccountMenu({ locale, user, compact = false, onLogout }: AccountMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const displayName = user.name?.trim() || user.email;
  const initials = getAccountInitials(displayName);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  async function logout() {
    if (onLogout) {
      await onLogout();
      return;
    }

    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    window.location.href = `/${locale}`;
  }

  return (
    <div ref={containerRef} className={cn("relative", compact && "w-full")}>
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className={cn(
          "focus-ring inline-flex items-center gap-2 rounded-full ps-1.5 pe-2 py-1 text-start",
          compact && "w-full justify-between rounded-2xl px-3 py-2.5"
        )}
        aria-haspopup="menu"
        aria-expanded={isOpen}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {initials}
        </span>
      </button>

      <div
        className={cn(
          "absolute inset-e-0 top-12 z-50 w-72 origin-top rounded-2xl border border-border bg-card p-2 shadow-2xl transition duration-150",
          isOpen ? "scale-100 opacity-100" : "pointer-events-none scale-95 opacity-0",
          compact && "inset-s-0 inset-e-auto top-14 w-full"
        )}
        role="menu"
      >
        <div className="rounded-xl bg-secondary/70 p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{initials}</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email || user.plan || user.role}</p>
            </div>
          </div>
        </div>

        <div className="mt-2 grid gap-1">
          <Link href="/dashboard" locale={locale} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-secondary" role="menuitem" onClick={() => setIsOpen(false)}>
            <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
            {pick(locale, dashboardCopy.openStudio).replace(locale === "ar" ? "الاستوديو" : "Studio", locale === "ar" ? "اللوحة" : "Dashboard")}
          </Link>
          <Link href="/studio" locale={locale} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition hover:bg-secondary" role="menuitem" onClick={() => setIsOpen(false)}>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
            {pick(locale, dashboardCopy.openStudio)}
          </Link>
          <button type="button" onClick={() => void logout()} className="flex items-center gap-2 rounded-xl px-3 py-2 text-start text-sm font-medium text-destructive transition hover:bg-secondary" role="menuitem">
            <LogOut className="h-4 w-4" />
            {pick(locale, authStatusCopy.logout)}
          </button>
        </div>
      </div>
    </div>
  );
}

function getAccountInitials(value: string) {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return <UserRound className="h-4 w-4" />;
  return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}
