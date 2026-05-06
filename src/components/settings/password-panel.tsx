"use client";

import { CheckCircle2, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";

const copy = {
  en: {
    eyebrow: "Security",
    title: "Change password",
    subtitle: "Use a strong password that is unique to ApplyKit AI.",
    hint: "For safety, password changes require your current password and are never autosaved.",
    current: "Current password",
    next: "New password",
    confirm: "Confirm new password",
    save: "Update password",
    saving: "Updating...",
    saved: "Password updated",
    mismatch: "The new passwords do not match.",
    failed: "Could not update the password. Check the current password and try again."
  },
  ar: {
    eyebrow: "الأمان",
    title: "تغيير كلمة المرور",
    subtitle: "استخدم كلمة مرور قوية ومختلفة عن باقي حساباتك.",
    hint: "للحماية، تغيير كلمة المرور يحتاج كلمة المرور الحالية ولا يتم حفظه تلقائيًا.",
    current: "كلمة المرور الحالية",
    next: "كلمة المرور الجديدة",
    confirm: "تأكيد كلمة المرور الجديدة",
    save: "تحديث كلمة المرور",
    saving: "جاري التحديث...",
    saved: "تم تحديث كلمة المرور",
    mismatch: "كلمتا المرور الجديدتان غير متطابقتين.",
    failed: "تعذر تحديث كلمة المرور. تأكد من الكلمة الحالية وحاول مرة أخرى."
  }
};

export function PasswordPanel({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error" | "mismatch">("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (newPassword !== confirmPassword) {
      setStatus("mismatch");
      return;
    }

    setStatus("saving");
    try {
      const response = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      if (!response.ok) throw new Error("failed");

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-5 lg:grid-cols-[1fr_0.85fr] lg:items-end">
        <div>
          <Badge tone="primary"><ShieldCheck className="h-3.5 w-3.5" /> {text.eyebrow}</Badge>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">{text.title}</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">{text.subtitle}</p>
        </div>
        <Card className="border-primary/20 bg-primary/5 p-5">
          <p className="text-sm font-bold text-primary">Hint</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{text.hint}</p>
        </Card>
      </section>

      <Card className="max-w-2xl p-6">
        <form className="grid gap-4" onSubmit={onSubmit}>
          <PasswordField label={text.current} value={currentPassword} onChange={setCurrentPassword} />
          <PasswordField label={text.next} value={newPassword} onChange={setNewPassword} />
          <PasswordField label={text.confirm} value={confirmPassword} onChange={setConfirmPassword} />

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit" disabled={status === "saving"}>
              <KeyRound className="h-4 w-4" />
              {status === "saving" ? text.saving : text.save}
            </Button>
            {status === "saved" && <Badge tone="success"><CheckCircle2 className="h-3.5 w-3.5" /> {text.saved}</Badge>}
            {status === "mismatch" && <Badge tone="danger">{text.mismatch}</Badge>}
            {status === "error" && <Badge tone="danger">{text.failed}</Badge>}
          </div>
        </form>
      </Card>
    </div>
  );
}

function PasswordField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold">{label}</span>
      <span className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3">
        <Lock className="h-4 w-4 shrink-0 text-primary" />
        <input className="min-w-0 flex-1 bg-transparent text-sm outline-none" value={value} onChange={(event) => onChange(event.target.value)} type="password" autoComplete="new-password" />
      </span>
    </label>
  );
}
