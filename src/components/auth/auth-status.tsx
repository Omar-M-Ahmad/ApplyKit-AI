"use client";

import { LogOut, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { authStatusCopy } from "@/lib/copy";
import { pick } from "@/lib/types";

interface AuthUserSummary {
  name: string;
  email: string;
  role?: string;
  plan?: string;
}

interface AuthStatusProps {
  locale: Locale;
  initialUser?: AuthUserSummary | null;
}

export function AuthStatus({ locale, initialUser = null }: AuthStatusProps) {
  const [user, setUser] = useState<AuthUserSummary | null>(initialUser);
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
    return <div className="hidden h-8 w-16 animate-pulse rounded-lg bg-secondary sm:block" aria-hidden />;
  }

  if (!user) {
    return (
      <Link href="/auth" locale={locale} className="hidden h-8 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium transition hover:bg-secondary sm:flex">
        {pick(locale, authStatusCopy.signIn)}
      </Link>
    );
  }

  return (
    <div className="hidden items-center gap-2 rounded-full border border-border bg-card py-1 ps-2 pe-1 sm:flex">
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-primary">
        <UserRound className="h-3.5 w-3.5" />
      </span>
      <span className="max-w-24 truncate text-xs font-medium" title={user.email}>{user.name || user.email}</span>
      <button type="button" onClick={logout} className="focus-ring inline-flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition hover:bg-secondary hover:text-foreground" aria-label={pick(locale, authStatusCopy.logout)}>
        <LogOut className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
