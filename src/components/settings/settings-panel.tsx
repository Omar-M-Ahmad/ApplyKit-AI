"use client";

import { CheckCircle2, CreditCard, KeyRound, Languages, Monitor, Moon, Save, ShieldCheck, Sun, UserRound, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { settingsCopy } from "@/lib/copy";
import type { AuthUser, PreferredLocale, PreferredTheme } from "@/lib/server/auth";
import { pick } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SettingsPanelProps {
  locale: Locale;
  user: AuthUser;
}

type SaveStatus = "idle" | "saving" | "saved" | "error";

/**
 * SettingsPanel
 *
 * Purpose:
 * - Separates billing, profile/preferences, and password changes into focused sections.
 * - Saves language and theme preferences immediately, while requiring an explicit save for name and email.
 * - Mirrors successful preference changes to localStorage for faster theme/locale restoration after login.
 */
export function SettingsPanel({ locale, user }: SettingsPanelProps) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [preferredLocale, setPreferredLocale] = useState<PreferredLocale>(user.preferredLocale);
  const [preferredTheme, setPreferredTheme] = useState<PreferredTheme>(user.preferredTheme);
  const [profileStatus, setProfileStatus] = useState<SaveStatus>("idle");
  const [preferenceStatus, setPreferenceStatus] = useState<SaveStatus>("idle");
  const [passwordStatus, setPasswordStatus] = useState<SaveStatus>("idle");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const didMountPreferencesRef = useRef(false);

  useEffect(() => {
    if (!didMountPreferencesRef.current) {
      didMountPreferencesRef.current = true;
      return;
    }

    const timer = window.setTimeout(() => {
      void savePreferences(preferredLocale, preferredTheme);
    }, 350);

    return () => window.clearTimeout(timer);
  }, [preferredLocale, preferredTheme]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileStatus("saving");
    setError("");

    try {
      await patchProfile({ name, email, preferredLocale, preferredTheme });
      setProfileStatus("saved");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : pick(locale, settingsCopy.failed));
      setProfileStatus("error");
    }
  }

  async function savePreferences(nextLocale: PreferredLocale, nextTheme: PreferredTheme) {
    setPreferenceStatus("saving");
    setError("");

    try {
      await patchProfile({ name, email, preferredLocale: nextLocale, preferredTheme: nextTheme });
      mirrorPreferences(nextLocale, nextTheme);
      setPreferenceStatus("saved");
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : pick(locale, settingsCopy.failed));
      setPreferenceStatus("error");
    }
  }

  async function updatePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError(pick(locale, settingsCopy.passwordMismatch));
      setPasswordStatus("error");
      return;
    }

    setPasswordStatus("saving");

    try {
      const response = await fetch("/api/profile/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : pick(locale, settingsCopy.failed));
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordStatus("saved");
    } catch (caughtError) {
      setPasswordError(caughtError instanceof Error ? caughtError.message : pick(locale, settingsCopy.failed));
      setPasswordStatus("error");
    }
  }

  async function patchProfile(payload: { name: string; email: string; preferredLocale: PreferredLocale; preferredTheme: PreferredTheme }) {
    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(typeof data.error === "string" ? data.error : pick(locale, settingsCopy.failed));
    }
  }

  function mirrorPreferences(nextLocale: PreferredLocale, nextTheme: PreferredTheme) {
    window.localStorage.setItem("applykit:preferred-locale", nextLocale);
    window.localStorage.setItem("applykit:preferred-theme", nextTheme);
    if (nextTheme === "system") {
      window.localStorage.removeItem("applykit-theme");
    } else {
      window.localStorage.setItem("applykit-theme", nextTheme);
    }
    document.documentElement.classList.toggle(
      "dark",
      nextTheme === "dark" || (nextTheme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)
    );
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

      <div className="mt-8 grid gap-6">
        <SettingsSection icon={CreditCard} title={pick(locale, settingsCopy.billingTitle)} description={pick(locale, settingsCopy.billingBody)}>
          <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 text-sm">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <span className="font-semibold">{user.plan} · {user.role}</span>
            </div>
            <Link href="/billing" locale={locale} className="focus-ring inline-flex h-10 items-center justify-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/90">
              {pick(locale, settingsCopy.openBilling)}
            </Link>
          </div>
        </SettingsSection>

        <SettingsSection icon={UserRound} title={pick(locale, settingsCopy.accountTitle)} description={pick(locale, settingsCopy.noteBody)}>
          <form onSubmit={saveProfile} className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <Card className="border-border bg-background p-5 shadow-none">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary text-primary"><UserRound className="h-5 w-5" /></span>
                <div>
                  <h3 className="text-base font-extrabold">{pick(locale, settingsCopy.profileTitle)}</h3>
                  <p className="text-xs text-muted-foreground">{user.role} · {user.plan}</p>
                </div>
              </div>
              <div className="grid gap-4">
                <TextField label={pick(locale, settingsCopy.name)} value={name} onChange={setName} autoComplete="name" />
                <TextField label={pick(locale, settingsCopy.email)} value={email} onChange={setEmail} type="email" autoComplete="email" />
              </div>
              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <StatusMessage status={profileStatus} error={error} savedText={pick(locale, settingsCopy.saved)} />
                <Button type="submit" className="h-11 rounded-xl px-5 font-bold" disabled={profileStatus === "saving"}>
                  <Save className="h-4 w-4" />
                  {profileStatus === "saving" ? pick(locale, settingsCopy.saving) : pick(locale, settingsCopy.save)}
                </Button>
              </div>
            </Card>

            <Card className="border-border bg-background p-5 shadow-none">
              <div className="mb-5 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary text-primary"><Languages className="h-5 w-5" /></span>
                <div>
                  <h3 className="text-base font-extrabold">{pick(locale, settingsCopy.preferencesTitle)}</h3>
                  <p className="text-xs text-muted-foreground">RTL/LTR · Light/Dark · Auto-save</p>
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
              <div className="mt-5"><StatusMessage status={preferenceStatus} error={error} savedText={pick(locale, settingsCopy.autoSaved)} /></div>
            </Card>
          </form>
        </SettingsSection>

        <SettingsSection icon={KeyRound} title={pick(locale, settingsCopy.passwordTitle)} description={pick(locale, settingsCopy.passwordBody)}>
          <form onSubmit={updatePassword} className="grid gap-4 md:grid-cols-3">
            <PasswordField label={pick(locale, settingsCopy.currentPassword)} value={currentPassword} onChange={setCurrentPassword} />
            <PasswordField label={pick(locale, settingsCopy.newPassword)} value={newPassword} onChange={setNewPassword} />
            <PasswordField label={pick(locale, settingsCopy.confirmPassword)} value={confirmPassword} onChange={setConfirmPassword} />
            <div className="md:col-span-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <StatusMessage status={passwordStatus} error={passwordError} savedText={pick(locale, settingsCopy.passwordUpdated)} />
              <Button type="submit" className="h-11 rounded-xl px-5 font-bold" disabled={passwordStatus === "saving"}>
                <KeyRound className="h-4 w-4" />
                {passwordStatus === "saving" ? pick(locale, settingsCopy.saving) : pick(locale, settingsCopy.updatePassword)}
              </Button>
            </div>
          </form>
        </SettingsSection>
      </div>
    </div>
  );
}

function SettingsSection({ icon: Icon, title, description, children }: { icon: LucideIcon; title: string; description: string; children: ReactNode }) {
  return (
    <Card className="overflow-hidden p-0">
      <div className="border-b border-border bg-secondary/35 p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
          <div>
            <h2 className="text-lg font-extrabold">{title}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
          </div>
        </div>
      </div>
      <div className="p-5">{children}</div>
    </Card>
  );
}

function StatusMessage({ status, error, savedText }: { status: SaveStatus; error: string; savedText: string }) {
  return (
    <div className="min-h-5 text-sm">
      {status === "saving" && <p className="font-semibold text-muted-foreground">Saving...</p>}
      {status === "saved" && <p className="font-semibold text-success">{savedText}</p>}
      {status === "error" && <p className="font-semibold text-destructive">{error}</p>}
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
        className="mt-2 h-11 w-full rounded-xl border border-border bg-card px-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10"
      />
    </label>
  );
}

function PasswordField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <TextField label={label} value={value} onChange={onChange} type="password" autoComplete="new-password" />;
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
        active ? "border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/15" : "border-border bg-card text-muted-foreground hover:border-primary/45 hover:text-foreground"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}
