"use client";

import { CheckCircle2, Languages, Mail, Moon, Save, Sun, UserRound, type LucideIcon } from "lucide-react";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type ThemePreference = "system" | "light" | "dark";

interface ProfileUser {
  name: string;
  email: string;
  preferredLocale?: Locale;
  preferredTheme?: ThemePreference;
}

interface SettingsPanelProps {
  locale: Locale;
  initialUser: ProfileUser;
}

const copy = {
  en: {
    eyebrow: "Account settings",
    title: "Personal details and workspace preferences",
    subtitle: "Keep account changes explicit, and let visual preferences autosave instantly for a faster daily workflow.",
    hint: "Name and email require Save. Language and theme autosave immediately.",
    account: "Identity",
    accountBody: "Used in your saved resume versions and application kit exports.",
    name: "Name",
    email: "Email",
    save: "Save identity",
    saving: "Saving...",
    saved: "Saved",
    preferences: "Preferences",
    preferencesBody: "These settings are stored on your account and mirrored locally for faster reloads.",
    language: "Preferred language",
    theme: "Preferred theme",
    english: "English",
    arabic: "Arabic",
    system: "System",
    light: "Light",
    dark: "Dark",
    autosaved: "Autosaved",
    failed: "Could not save changes. Check your connection and try again."
  },
  ar: {
    eyebrow: "إعدادات الحساب",
    title: "البيانات الشخصية وتفضيلات مساحة العمل",
    subtitle: "تغييرات الحساب تبقى بزر حفظ واضح، أما تفضيلات الشكل واللغة فتُحفظ مباشرة لتجربة أسرع.",
    hint: "الاسم والإيميل يحتاجان حفظ. اللغة والوضع يتم حفظهما تلقائيًا.",
    account: "الهوية",
    accountBody: "تظهر داخل نسخ السيرة المحفوظة وحزم التقديم التي يتم تصديرها.",
    name: "الاسم",
    email: "البريد الإلكتروني",
    save: "حفظ الهوية",
    saving: "جاري الحفظ...",
    saved: "تم الحفظ",
    preferences: "التفضيلات",
    preferencesBody: "يتم حفظها في الحساب ومزامنتها محليًا لتسريع التحميل.",
    language: "اللغة المفضلة",
    theme: "الوضع المفضل",
    english: "English",
    arabic: "العربية",
    system: "النظام",
    light: "نهاري",
    dark: "ليلي",
    autosaved: "تم الحفظ تلقائيًا",
    failed: "تعذر حفظ التغييرات. افحص الاتصال وحاول مرة أخرى."
  }
};

export function SettingsPanel({ locale, initialUser }: SettingsPanelProps) {
  const text = copy[locale];
  const [name, setName] = useState(initialUser.name);
  const [email, setEmail] = useState(initialUser.email);
  const [preferredLocale, setPreferredLocale] = useState<Locale>(initialUser.preferredLocale || locale);
  const [preferredTheme, setPreferredTheme] = useState<ThemePreference>(initialUser.preferredTheme || "system");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    window.localStorage.setItem("applykit:preferred-locale", preferredLocale);
    window.localStorage.setItem("applykit:preferred-theme", preferredTheme);
    window.localStorage.setItem("applykit-theme", preferredTheme);

    startTransition(async () => {
      await saveProfile({ name, email, preferredLocale, preferredTheme, preferenceOnly: true });
    });
    // Autosave preferences only when these values change. Identity remains explicit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferredLocale, preferredTheme]);

  async function onSaveIdentity() {
    setStatus("saving");
    const result = await saveProfile({ name, email, preferredLocale, preferredTheme });
    setStatus(result.ok ? "saved" : "error");
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-5 lg:grid-cols-[1fr_0.85fr] lg:items-end">
        <div>
          <Badge tone="primary">{text.eyebrow}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{text.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{text.subtitle}</p>
        </div>
        <Card className="border-primary/20 bg-primary/5 p-5">
          <p className="text-sm font-bold text-primary">Hint</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{text.hint}</p>
        </Card>
      </section>

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <Card className="p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary"><UserRound className="h-5 w-5" /></span>
            <div>
              <h2 className="text-lg font-extrabold">{text.account}</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{text.accountBody}</p>
            </div>
          </div>

          <div className="grid gap-4">
            <Field label={text.name} icon={UserRound} value={name} onChange={setName} autoComplete="name" />
            <Field label={text.email} icon={Mail} value={email} onChange={setEmail} type="email" autoComplete="email" />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button onClick={onSaveIdentity} disabled={status === "saving"}>
              <Save className="h-4 w-4" />
              {status === "saving" ? text.saving : text.save}
            </Button>
            {status === "saved" && <Badge tone="success"><CheckCircle2 className="h-3.5 w-3.5" /> {text.saved}</Badge>}
            {status === "error" && <Badge tone="danger">{text.failed}</Badge>}
          </div>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary"><Languages className="h-5 w-5" /></span>
            <div>
              <h2 className="text-lg font-extrabold">{text.preferences}</h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{text.preferencesBody}</p>
            </div>
          </div>

          <PreferenceGroup label={text.language}>
            <Segment active={preferredLocale === "en"} onClick={() => setPreferredLocale("en")}>{text.english}</Segment>
            <Segment active={preferredLocale === "ar"} onClick={() => setPreferredLocale("ar")}>{text.arabic}</Segment>
          </PreferenceGroup>

          <PreferenceGroup label={text.theme} className="mt-5">
            <Segment active={preferredTheme === "system"} onClick={() => setPreferredTheme("system")}>System</Segment>
            <Segment active={preferredTheme === "light"} onClick={() => setPreferredTheme("light")}><Sun className="h-3.5 w-3.5" /> {text.light}</Segment>
            <Segment active={preferredTheme === "dark"} onClick={() => setPreferredTheme("dark")}><Moon className="h-3.5 w-3.5" /> {text.dark}</Segment>
          </PreferenceGroup>

          <div className="mt-5">
            <Badge tone={isPending ? "warning" : "success"}>{isPending ? text.saving : text.autosaved}</Badge>
          </div>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, icon: Icon, value, onChange, type = "text", autoComplete }: { label: string; icon: LucideIcon; value: string; onChange: (value: string) => void; type?: string; autoComplete?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <span className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3">
        <Icon className="h-4 w-4 shrink-0 text-primary" />
        <input className="min-w-0 flex-1 bg-transparent text-sm outline-none" value={value} onChange={(event) => onChange(event.target.value)} type={type} autoComplete={autoComplete} />
      </span>
    </label>
  );
}

function PreferenceGroup({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <p className="mb-2 text-sm font-semibold">{label}</p>
      <div className="grid gap-2 sm:grid-cols-3">{children}</div>
    </div>
  );
}

function Segment({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition",
        active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}

async function saveProfile(payload: { name: string; email: string; preferredLocale: Locale; preferredTheme: ThemePreference; preferenceOnly?: boolean }) {
  try {
    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}
