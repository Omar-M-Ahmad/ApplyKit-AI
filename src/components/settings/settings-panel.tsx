"use client";

import { CheckCircle2, Languages, Monitor, Moon, Save, Sun, UserRound, type LucideIcon } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { settingsCopy } from "@/lib/copy";
import type { AuthUser, PreferredLocale, PreferredTheme } from "@/lib/server/auth";
import { pick } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SettingsPanelProps {
  locale: Locale;
  user: AuthUser;
}

/**
 * SettingsPanel
 *
 * Purpose:
 * - Provides one clean form for account identity and UX preferences.
 * - Keeps preference state local until save, then persists it through /api/profile.
 * - Mirrors successful preference changes to localStorage for quick theme/locale restoration.
 */
export function SettingsPanel({ locale, user }: SettingsPanelProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [preferredLocale, setPreferredLocale] = useState<PreferredLocale>(user.preferredLocale);
  const [preferredTheme, setPreferredTheme] = useState<PreferredTheme>(user.preferredTheme);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setError("");

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, preferredLocale, preferredTheme })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : pick(locale, settingsCopy.failed));
      }

      window.localStorage.setItem("applykit:preferred-locale", preferredLocale);
      window.localStorage.setItem("applykit:preferred-theme", preferredTheme);
      if (preferredTheme === "system") {
        window.localStorage.removeItem("applykit-theme");
      } else {
        window.localStorage.setItem("applykit-theme", preferredTheme);
      }
      document.documentElement.classList.toggle(
        "dark",
        preferredTheme === "dark" || (preferredTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
      );
      setStatus("saved");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : pick(locale, settingsCopy.failed));
      setStatus("error");
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <section className="grid gap-6 lg:grid-cols-[1fr_0.75fr] lg:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">{pick(locale, settingsCopy.eyebrow)}</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl">{pick(locale, settingsCopy.title)}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">{pick(locale, settingsCopy.subtitle)}</p>
        </div>
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-sm font-bold">{pick(locale, settingsCopy.noteTitle)}</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{pick(locale, settingsCopy.noteBody)}</p>
            </div>
          </div>
        </Card>
      </section>

      <form onSubmit={submit} className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Card className="p-5 sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary text-primary">
              <UserRound className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold">{pick(locale, settingsCopy.profileTitle)}</h2>
              <p className="text-xs text-muted-foreground">{user.role} · {user.plan}</p>
            </div>
          </div>

          <div className="grid gap-4">
            <TextField label={pick(locale, settingsCopy.name)} value={name} onChange={setName} autoComplete="name" />
            <TextField label={pick(locale, settingsCopy.email)} value={email} onChange={setEmail} type="email" autoComplete="email" />
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary text-primary">
              <Languages className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold">{pick(locale, settingsCopy.preferencesTitle)}</h2>
              <p className="text-xs text-muted-foreground">RTL/LTR · Light/Dark</p>
            </div>
          </div>

          <div className="grid gap-5">
            <PreferenceGroup label={pick(locale, settingsCopy.language)}>
              <ChoiceButton active={preferredLocale === "en"} label={pick(locale, settingsCopy.english)} icon={Languages} onClick={() => setPreferredLocale("en")} />
              <ChoiceButton active={preferredLocale === "ar"} label={pick(locale, settingsCopy.arabic)} icon={Languages} onClick={() => setPreferredLocale("ar")} />
            </PreferenceGroup>

            <PreferenceGroup label={pick(locale, settingsCopy.theme)}>
              <ChoiceButton active={preferredTheme === "system"} label={pick(locale, settingsCopy.system)} icon={Monitor} onClick={() => setPreferredTheme("system")} />
              <ChoiceButton active={preferredTheme === "light"} label={pick(locale, settingsCopy.light)} icon={Sun} onClick={() => setPreferredTheme("light")} />
              <ChoiceButton active={preferredTheme === "dark"} label={pick(locale, settingsCopy.dark)} icon={Moon} onClick={() => setPreferredTheme("dark")} />
            </PreferenceGroup>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <div className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="min-h-5 text-sm">
              {status === "saved" && <p className="font-semibold text-success">{pick(locale, settingsCopy.saved)}</p>}
              {status === "error" && <p className="font-semibold text-destructive">{error}</p>}
            </div>
            <Button type="submit" className="h-11 rounded-xl px-5 font-bold" disabled={status === "saving"}>
              <Save className="h-4 w-4" />
              {status === "saving" ? pick(locale, settingsCopy.saving) : pick(locale, settingsCopy.save)}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

function TextField({ label, value, onChange, type = "text", autoComplete }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      <input
        required
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
      />
    </label>
  );
}

function PreferenceGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold">{label}</p>
      <div className="grid gap-2 sm:grid-cols-3">{children}</div>
    </div>
  );
}

function ChoiceButton({ active, label, icon: Icon, onClick }: { active: boolean; label: string; icon: LucideIcon; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-bold transition",
        active ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/15" : "border-border bg-background text-muted-foreground hover:border-primary/45 hover:text-foreground"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}
