"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { AccountMenu, type AccountUserSummary } from "@/components/auth/account-menu";
import { authStatusCopy } from "@/lib/copy";
import { pick } from "@/lib/types";

interface AuthStatusProps {
  locale: Locale;
  initialUser?: AccountUserSummary | null;
}

export function AuthStatus({ locale, initialUser = null }: AuthStatusProps) {
  const [user, setUser] = useState<AccountUserSummary | null>(initialUser);
  const [isLoading, setIsLoading] = useState(!initialUser);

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
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [initialUser]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    setUser(null);
    window.location.href = `/${locale}`;
  }

  if (isLoading) {
    return <div className="hidden h-9 w-24 animate-pulse rounded-full bg-secondary sm:block" aria-hidden />;
  }

  if (!user) {
    return (
      <Link href="/auth" locale={locale} className="hidden h-9 items-center rounded-full border border-border bg-card px-4 text-xs font-semibold transition hover:bg-secondary sm:flex">
        {pick(locale, authStatusCopy.signIn)}
      </Link>
    );
  }

  return <AccountMenu locale={locale} user={user} onLogout={logout} />;
}
