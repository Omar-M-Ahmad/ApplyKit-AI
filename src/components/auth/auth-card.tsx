"use client";

import { LockKeyhole, Mail, UserRound, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { authCopy } from "@/lib/copy";
import { pick } from "@/lib/types";
import { cn } from "@/lib/utils";

export function AuthCard({ locale, redirectTo }: { locale: Locale; redirectTo?: string }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("");
    setIsSubmitting(true);

    try {
      const response = await fetch(isRegister ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : pick(locale, authCopy.failed));
      }

      setStatus(pick(locale, authCopy.success));
      window.location.href = getSafeRedirect(locale, redirectTo);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : pick(locale, authCopy.failed));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
      <section>
        <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{pick(locale, authCopy.badge)}</span>
        <h1 className="mt-4 max-w-xl text-3xl font-extrabold tracking-tight sm:text-5xl">{pick(locale, authCopy.title)}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{pick(locale, authCopy.subtitle)}</p>
      </section>

      <Card className="p-5 sm:p-6">
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-secondary p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={cn("rounded-xl px-3 py-2 text-sm font-semibold transition", !isRegister ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}
          >
            {pick(locale, authCopy.signIn)}
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={cn("rounded-xl px-3 py-2 text-sm font-semibold transition", isRegister ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}
          >
            {pick(locale, authCopy.createAccount)}
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {isRegister && (
            <AuthInput icon={UserRound} label={pick(locale, authCopy.name)} value={name} onChange={setName} autoComplete="name" />
          )}
          <AuthInput icon={Mail} label={pick(locale, authCopy.email)} value={email} onChange={setEmail} type="email" autoComplete="email" />
          <AuthInput icon={LockKeyhole} label={pick(locale, authCopy.password)} value={password} onChange={setPassword} type="password" autoComplete={isRegister ? "new-password" : "current-password"} />
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? pick(locale, authCopy.working) : pick(locale, authCopy.continue)}
          </Button>
        </form>

        {status && <p className="mt-4 text-xs text-success">{status}</p>}
        {error && <p className="mt-4 text-xs text-destructive">{error}</p>}
      </Card>
    </main>
  );
}

function AuthInput({ icon: Icon, label, value, onChange, type = "text", autoComplete }: {
  icon: LucideIcon;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block text-xs font-medium text-muted-foreground">
      {label}
      <span className="mt-1 flex h-11 items-center gap-2 rounded-xl border border-border bg-background px-3 text-foreground">
        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
        <input
          required
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </span>
    </label>
  );
}


function getSafeRedirect(locale: Locale, redirectTo?: string) {
  if (!redirectTo) return `/${locale}/dashboard`;

  const localePrefix = `/${locale}/`;
  if (!redirectTo.startsWith(localePrefix) || redirectTo.startsWith("//")) {
    return `/${locale}/dashboard`;
  }

  return redirectTo;
}
