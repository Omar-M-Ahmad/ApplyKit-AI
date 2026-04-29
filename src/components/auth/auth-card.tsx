"use client";

import { LockKeyhole, Mail, UserRound, type LucideIcon } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const copy = {
  badge: { en: "Account", ar: "الحساب" },
  title: { en: "Save every resume version to your account.", ar: "احفظ كل نسخ السيرة داخل حسابك." },
  subtitle: {
    en: "Create an account or sign in to sync Studio versions, dashboard data, and exported application kits through the database.",
    ar: "أنشئ حسابًا أو سجل الدخول لمزامنة نسخ الاستوديو وبيانات اللوحة وحزم التقديم عبر قاعدة البيانات."
  },
  signIn: { en: "Sign in", ar: "تسجيل الدخول" },
  createAccount: { en: "Create account", ar: "إنشاء حساب" },
  name: { en: "Name", ar: "الاسم" },
  email: { en: "Email", ar: "البريد الإلكتروني" },
  password: { en: "Password", ar: "كلمة المرور" },
  continue: { en: "Continue", ar: "متابعة" },
  working: { en: "Working...", ar: "جاري التنفيذ..." },
  dbNote: {
    en: "Requires DATABASE_URL and AUTH_SECRET in .env.local. Without them, the app keeps local-only saving.",
    ar: "تحتاج DATABASE_URL و AUTH_SECRET داخل .env.local. بدونها يبقى الحفظ محليًا فقط."
  },
  success: { en: "Signed in. Redirecting to dashboard...", ar: "تم تسجيل الدخول. جارٍ فتح اللوحة..." }
};

export function AuthCard({ locale }: { locale: Locale }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRegister = mode === "register";
  const text = (value: { en: string; ar: string }) => value[locale];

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
        throw new Error(typeof data.error === "string" ? data.error : "Authentication failed.");
      }

      setStatus(text(copy.success));
      window.location.href = `/${locale}/dashboard`;
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : "Authentication failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-73px)] max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
      <section>
        <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{text(copy.badge)}</span>
        <h1 className="mt-4 max-w-xl text-3xl font-extrabold tracking-tight sm:text-5xl">{text(copy.title)}</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">{text(copy.subtitle)}</p>
        <div className="mt-6 rounded-2xl border border-border bg-card p-4 text-xs leading-6 text-muted-foreground">
          {text(copy.dbNote)}
        </div>
      </section>

      <Card className="p-5 sm:p-6">
        <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-secondary p-1">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={cn("rounded-xl px-3 py-2 text-sm font-semibold transition", !isRegister ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}
          >
            {text(copy.signIn)}
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={cn("rounded-xl px-3 py-2 text-sm font-semibold transition", isRegister ? "bg-card text-foreground shadow-sm" : "text-muted-foreground")}
          >
            {text(copy.createAccount)}
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {isRegister && (
            <AuthInput icon={UserRound} label={text(copy.name)} value={name} onChange={setName} autoComplete="name" />
          )}
          <AuthInput icon={Mail} label={text(copy.email)} value={email} onChange={setEmail} type="email" autoComplete="email" />
          <AuthInput icon={LockKeyhole} label={text(copy.password)} value={password} onChange={setPassword} type="password" autoComplete={isRegister ? "new-password" : "current-password"} />
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? text(copy.working) : text(copy.continue)}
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
