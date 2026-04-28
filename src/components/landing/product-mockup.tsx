import { FileText, Linkedin, Mail, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/i18n/routing";
import { productMockupCopy } from "@/lib/content";
import { getTextDirection, pick } from "@/lib/types";

export function ProductMockup({ locale }: { locale: Locale }) {
  const tabs = [FileText, Linkedin, Mail, Shield];

  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[40px] bg-primary/10 blur-3xl" />
      <div className="overflow-hidden rounded-[28px] border border-border bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-400" />
            <span className="h-3 w-3 rounded-full bg-yellow-400" />
            <span className="h-3 w-3 rounded-full bg-green-400" />
            <span className="text-sm font-semibold">{pick(locale, productMockupCopy.title)}</span>
          </div>
          <Badge tone="primary">{pick(locale, productMockupCopy.match)}</Badge>
        </div>

        <div className="grid min-h-[420px] md:grid-cols-[0.85fr_1.15fr]" dir={getTextDirection(locale)}>
          <div className="border-e border-border bg-secondary/45 p-5">
            <div className="mb-4">
              <p className="text-sm font-semibold">{pick(locale, productMockupCopy.interview)}</p>
              <p className="mt-1 text-xs text-muted-foreground">{pick(locale, productMockupCopy.completed)}</p>
            </div>
            <div className="space-y-3">
              {productMockupCopy.questions.map((question, index) => (
                <div key={pick(locale, question)} className="rounded-xl border border-border bg-card p-3">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium">{pick(locale, question)}</span>
                    <span className="h-2 w-2 rounded-full bg-primary" />
                  </div>
                  {index === 2 && <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-muted-foreground">{pick(locale, productMockupCopy.jobHint)}</p>}
                </div>
              ))}
            </div>
          </div>

          <div className="p-5">
            <div className="mb-4 grid grid-cols-4 gap-2 rounded-xl bg-secondary p-1">
              {tabs.map((Icon, index) => (
                <div key={index} className="rounded-lg bg-card px-3 py-2 text-center text-xs text-muted-foreground">
                  <Icon className="mx-auto h-3.5 w-3.5" />
                </div>
              ))}
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex gap-4" dir={getTextDirection(locale)}>
                <div className="w-1/3 rounded-lg bg-[#071A33] p-3 text-white">
                  <div className="mb-3 h-10 w-10 rounded-full bg-white/15" />
                  <div className="mb-2 h-2 w-20 rounded bg-white/40" />
                  <div className="mb-5 h-2 w-16 rounded bg-white/25" />
                  <div className="space-y-2">
                    <div className="h-1.5 rounded bg-white/30" />
                    <div className="h-1.5 rounded bg-white/20" />
                    <div className="h-1.5 rounded bg-white/20" />
                  </div>
                </div>
                <div className="flex-1 space-y-3">
                  <div className="h-3 w-28 rounded bg-primary/30" />
                  <div className="space-y-1.5">
                    <div className="h-2 rounded bg-muted" />
                    <div className="h-2 w-5/6 rounded bg-muted" />
                    <div className="h-2 w-4/6 rounded bg-muted" />
                  </div>
                  <div className="h-3 w-24 rounded bg-primary/30" />
                  <div className="space-y-1.5">
                    <div className="h-2 rounded bg-muted" />
                    <div className="h-2 w-3/4 rounded bg-muted" />
                    <div className="h-2 w-5/6 rounded bg-muted" />
                  </div>
                  <Badge tone="success">{pick(locale, productMockupCopy.atsReady)}</Badge>
                </div>
              </div>
            </div>
            <div className="mt-3 rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs leading-5 text-muted-foreground">
              {pick(locale, productMockupCopy.insight)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
