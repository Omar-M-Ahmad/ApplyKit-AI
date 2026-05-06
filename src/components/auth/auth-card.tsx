"use client";

import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { authCopy } from "@/lib/copy";
import { pick } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ArrowRight, CheckCircle2, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";

/**
 * AuthCard
 *
 * Purpose:
 * - Provides a focused sign-in/sign-up experience for ApplyKit AI accounts.
 * - Keeps the account entry lightweight, bilingual, and aligned with the site visual system.
 * - Redirects safely to dashboard or the requested authenticated page after success.
 */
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

      const preferredLocale = data.user?.preferredLocale === "ar" ? "ar" : "en";
      const preferredTheme = ["system", "light", "dark"].includes(data.user?.preferredTheme) ? data.user.preferredTheme : "system";
      window.localStorage.setItem("applykit:preferred-locale", preferredLocale);
      window.localStorage.setItem("applykit:preferred-theme", preferredTheme);
      if (preferredTheme === "system") {
        window.localStorage.removeItem("applykit-theme");
      } else {
        window.localStorage.setItem("applykit-theme", preferredTheme);
      }
      setStatus(pick(locale, authCopy.success));
      window.location.href = getSafeRedirect(locale, redirectTo, preferredLocale);
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : pick(locale, authCopy.failed));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="relative isolate flex min-h-[calc(100vh-73px)] items-center justify-center overflow-hidden px-4 py-10 sm:px-6 lg:px-8">
      <div className="absolute inset-0 -z-20 bg-[radial-gradient(circle_at_top_left,color-mix(in_oklab,var(--primary)_18%,transparent),transparent_34%),linear-gradient(135deg,color-mix(in_oklab,var(--secondary)_65%,transparent),var(--background)_52%,color-mix(in_oklab,var(--primary)_8%,transparent))]" />
      <div className="absolute left-1/2 top-10 -z-10 h-52 w-52 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

      <section className="grid w-full max-w-4xl overflow-hidden rounded-4xl border border-border/80 bg-card shadow-[0_30px_90px_rgba(7,26,51,0.13)] dark:shadow-[0_30px_90px_rgba(0,0,0,0.35)] lg:grid-cols-[0.82fr_1fr]">
        <aside className="relative flex min-h-78 flex-col justify-between overflow-hidden bg-primary p-8 text-primary-foreground sm:p-10">
          <div className="absolute -right-14 -top-14 h-44 w-44 rounded-full border border-white/20 bg-white/10" />
          <div className="absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-black/10 blur-2xl" />

          <div className="relative">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
              <ShieldCheck className="h-6 w-6" strokeWidth={2.4} />
            </div>
            <p className="mt-7 text-xs font-bold uppercase tracking-[0.28em] text-white/75">ApplyKit AI</p>
            <h1 className="mt-3 max-w-xs text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {isRegister ? pick(locale, authCopy.registerPanelTitle) : pick(locale, authCopy.loginPanelTitle)}
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-white/80">
              {pick(locale, authCopy.panelSubtitle)}
            </p>
          </div>

          <div className="relative mt-10 space-y-3 text-sm text-white/85">
            <AuthPoint label={pick(locale, authCopy.panelPointOne)} />
            <AuthPoint label={pick(locale, authCopy.panelPointTwo)} />
            <AuthPoint label={pick(locale, authCopy.panelPointThree)} />
          </div>
        </aside>

        <div className="bg-card px-6 py-8 sm:px-10 sm:py-10">
          <div className="mb-7 text-center sm:text-start">
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              {pick(locale, authCopy.badge)}
            </span>
            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {isRegister ? pick(locale, authCopy.createAccount) : pick(locale, authCopy.signIn)}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {isRegister ? pick(locale, authCopy.registerSubtitle) : pick(locale, authCopy.loginSubtitle)}
            </p>
          </div>

          <div className="mb-7 grid grid-cols-2 rounded-2xl border border-border bg-secondary/70 p-1">
            <AuthModeButton isActive={!isRegister} onClick={() => setMode("login")} label={pick(locale, authCopy.signIn)} />
            <AuthModeButton isActive={isRegister} onClick={() => setMode("register")} label={pick(locale, authCopy.createAccount)} />
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-4">
              {isRegister && (
                <AuthInput icon={UserRound} label={pick(locale, authCopy.name)} value={name} onChange={setName} autoComplete="name" />
              )}
              <AuthInput icon={Mail} label={pick(locale, authCopy.email)} value={email} onChange={setEmail} type="email" autoComplete="email" />
              <AuthInput icon={LockKeyhole} label={pick(locale, authCopy.password)} value={password} onChange={setPassword} type="password" autoComplete={isRegister ? "new-password" : "current-password"} />
            </div>

            {!isRegister && (
              <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <label className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 rounded border border-border bg-background" />
                  {pick(locale, authCopy.rememberMe)}
                </label>
                <button type="button" className="font-semibold text-primary transition hover:text-primary/80">
                  {pick(locale, authCopy.forgotPassword)}
                </button>
              </div>
            )}

            <Button type="submit" className="h-11 w-full rounded-xl text-sm font-bold shadow-lg shadow-primary/20" disabled={isSubmitting}>
              {isSubmitting ? pick(locale, authCopy.working) : isRegister ? pick(locale, authCopy.createAccount) : pick(locale, authCopy.signIn)}
              <ArrowRight className={cn("h-4 w-4", locale === "ar" && "rotate-180")} />
            </Button>
          </form>

          {(status || error) && (
            <div
              className={cn(
                "mt-5 rounded-2xl border px-4 py-3 text-xs font-medium",
                status && "border-success/25 bg-success/10 text-success",
                error && "border-destructive/25 bg-destructive/10 text-destructive"
              )}
            >
              {status || error}
            </div>
          )}

          <div className="mt-7 border-t border-border pt-6 text-center text-sm text-muted-foreground">
            {isRegister ? pick(locale, authCopy.hasAccount) : pick(locale, authCopy.noAccount)}{" "}
            <button
              type="button"
              onClick={() => setMode(isRegister ? "login" : "register")}
              className="font-bold text-primary transition hover:text-primary/80"
            >
              {isRegister ? pick(locale, authCopy.signIn) : pick(locale, authCopy.createAccount)}
            </button>
          </div>

          <p className="mt-5 text-center text-xs leading-6 text-muted-foreground">
            {pick(locale, authCopy.legalPrefix)}{" "}
            <Link href="/terms" locale={locale} className="font-semibold text-foreground underline underline-offset-4 hover:text-primary">
              {pick(locale, authCopy.terms)}
            </Link>{" "}
            {pick(locale, authCopy.and)}{" "}
            <Link href="/privacy" locale={locale} className="font-semibold text-foreground underline underline-offset-4 hover:text-primary">
              {pick(locale, authCopy.privacy)}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

function AuthModeButton({ isActive, onClick, label }: { isActive: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-xl px-3 py-2.5 text-sm font-bold transition",
        isActive ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}

function AuthPoint({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3">
      <CheckCircle2 className="h-4 w-4 shrink-0 text-white" />
      <span>{label}</span>
    </div>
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
    <label className="block text-xs font-bold text-foreground/80">
      {label}
      <span className="mt-2 flex h-12 items-center gap-3 border-b border-border bg-transparent text-foreground focus-within:border-primary">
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

function getSafeRedirect(locale: Locale, redirectTo?: string, preferredLocale?: Locale) {
  const targetLocale = preferredLocale || locale;
  if (!redirectTo) return `/${targetLocale}/dashboard`;

  const localePrefix = `/${locale}/`;
  if (!redirectTo.startsWith(localePrefix) || redirectTo.startsWith("//")) {
    return `/${targetLocale}/dashboard`;
  }

  return redirectTo;
}
