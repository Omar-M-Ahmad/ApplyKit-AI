"use client";

import { Check, Eye } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Locale } from "@/i18n/routing";
import { templates } from "@/lib/content";
import { cn } from "@/lib/utils";
import type { TemplateCategory } from "@/lib/types";
import { pick } from "@/lib/types";

const filters: { id: TemplateCategory; label: { en: string; ar: string } }[] = [
  { id: "all", label: { en: "All", ar: "الكل" } },
  { id: "ats", label: { en: "ATS", ar: "ATS" } },
  { id: "tech", label: { en: "Tech", ar: "تقني" } },
  { id: "executive", label: { en: "Executive", ar: "تنفيذي" } },
  { id: "creative", label: { en: "Creative", ar: "إبداعي" } },
  { id: "arabic", label: { en: "Arabic RTL", ar: "عربي RTL" } },
  { id: "entry", label: { en: "Entry Level", ar: "بداية مهنية" } }
];

interface TemplatesGridProps {
  locale: Locale;
  useLabel: string;
  previewLabel: string;
  selectedLabel: string;
  atsLabel: string;
  pdfLabel: string;
  rtlLabel: string;
}

export function TemplatesGrid({ locale, useLabel, previewLabel, selectedLabel, atsLabel, pdfLabel, rtlLabel }: TemplatesGridProps) {
  const [selectedId, setSelectedId] = useState("modern-tech");
  const [filter, setFilter] = useState<TemplateCategory>("all");
  const visibleTemplates = useMemo(() => templates.filter((template) => filter === "all" || template.category === filter), [filter]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                "focus-ring rounded-full border px-3 py-1.5 text-xs font-medium transition",
                filter === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {pick(locale, item.label)}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleTemplates.map((template, index) => {
            const selected = selectedId === template.id;
            return (
              <Card key={template.id} className={cn("overflow-hidden p-4 transition", selected && "border-primary bg-primary/5")}>
                <div className="relative mb-4 h-56 rounded-xl border border-border bg-background p-4">
                  {selected && (
                    <span className="absolute end-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                  <ResumeThumb variant={index} locale={locale} />
                </div>
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{pick(locale, template.name)}</h3>
                      <p className="text-xs capitalize text-muted-foreground">{template.category}</p>
                    </div>
                    <Badge tone={selected ? "primary" : "muted"}>{selected ? selectedLabel : template.tags[0]}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="success">{atsLabel}</Badge>
                    <Badge>{pdfLabel}</Badge>
                    {template.rtlReady && <Badge tone="primary">{rtlLabel}</Badge>}
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="secondary" size="sm" className="flex-1">
                      <Eye className="h-3.5 w-3.5" /> {previewLabel}
                    </Button>
                    <Button type="button" size="sm" className="flex-1" onClick={() => setSelectedId(template.id)}>
                      {selected ? selectedLabel : useLabel}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="h-fit p-5 lg:sticky lg:top-24">
        <h2 className="text-base font-semibold">{locale === "ar" ? "نصائح القوالب" : "Template tips"}</h2>
        <div className="mt-4 space-y-4 text-sm leading-6 text-muted-foreground">
          <p>{locale === "ar" ? "اختر قوالب ATS للأدوار المؤسسية لأنها تقلل العناصر البصرية غير الضرورية." : "Choose ATS templates for corporate roles because they reduce unnecessary visual noise."}</p>
          <p>{locale === "ar" ? "اختر Modern Tech إذا كانت خبرتك التقنية ومشاريعك هي نقطة القوة الأساسية." : "Choose Modern Tech when your technical projects and stack are the strongest proof."}</p>
          <p>{locale === "ar" ? "استخدم Arabic Professional للتقديمات العربية أو المحلية التي تحتاج ترتيب RTL مضبوط." : "Use Arabic Professional for Arabic or local applications that need clean RTL layout."}</p>
        </div>
      </Card>
    </div>
  );
}

function ResumeThumb({ variant, locale }: { variant: number; locale: Locale }) {
  const sidebarFirst = variant % 3 !== 1;
  return (
    <div className="h-full rounded-lg bg-card p-3 shadow-sm" dir={locale === "ar" ? "rtl" : "ltr"}>
      <div className="mb-3 h-3 w-28 rounded bg-primary/30" />
      <div className={cn("grid h-[calc(100%-24px)] gap-3", sidebarFirst ? "grid-cols-[0.34fr_0.66fr]" : "grid-cols-1")}>
        {sidebarFirst && <div className="rounded bg-[#071A33] p-2"><div className="mb-3 h-8 w-8 rounded-full bg-white/20" /><div className="space-y-1.5"><div className="h-1.5 rounded bg-white/25" /><div className="h-1.5 rounded bg-white/20" /><div className="h-1.5 rounded bg-white/20" /></div></div>}
        <div className="space-y-2">
          <div className="h-2 rounded bg-muted" />
          <div className="h-2 w-5/6 rounded bg-muted" />
          <div className="h-2 w-2/3 rounded bg-muted" />
          <div className="mt-4 h-2 w-24 rounded bg-primary/25" />
          <div className="h-2 rounded bg-muted" />
          <div className="h-2 w-4/5 rounded bg-muted" />
          <div className="mt-4 flex gap-1">
            <div className="h-5 w-12 rounded bg-secondary" />
            <div className="h-5 w-12 rounded bg-secondary" />
            <div className="h-5 w-12 rounded bg-secondary" />
          </div>
        </div>
      </div>
    </div>
  );
}
