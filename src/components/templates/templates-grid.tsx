"use client";

import { Check, Eye, LayoutTemplate } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ResumeTemplatePreview } from "@/components/templates/resume-template-preview";
import type { Locale } from "@/i18n/routing";
import { templates, templateTips } from "@/lib/content";
import { SELECTED_TEMPLATE_STORAGE_KEY, DEFAULT_TEMPLATE_ID, normalizeTemplateId } from "@/lib/resume";
import type { ResumeTemplateId, TemplateCategory } from "@/lib/types";
import { pick } from "@/lib/types";
import { cn } from "@/lib/utils";

const filters: { id: TemplateCategory; label: { en: string; ar: string } }[] = [
  { id: "all", label: { en: "All", ar: "الكل" } },
  { id: "ats", label: { en: "ATS", ar: "ATS" } },
  { id: "tech", label: { en: "Tech", ar: "تقني" } },
  { id: "executive", label: { en: "Executive", ar: "تنفيذي" } },
  { id: "creative", label: { en: "Creative", ar: "إبداعي" } },
  { id: "arabic", label: { en: "Arabic RTL", ar: "عربي RTL" } },
  { id: "entry", label: { en: "Entry Level", ar: "بداية مهنية" } }
];

const copy = {
  previewTitle: { en: "Live template preview", ar: "معاينة القالب" },
  previewHint: { en: "Preview and select the layout before building the CV in Studio.", ar: "عاين القالب واختر الشكل قبل بناء السيرة داخل الاستوديو." },
  selectedForStudio: { en: "Saved for Studio", ar: "تم حفظه للاستوديو" },
  openStudio: { en: "Open Studio", ar: "افتح الاستوديو" },
  templateChoice: { en: "Current template", ar: "القالب الحالي" }
};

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
  const [selectedId, setSelectedId] = useState<ResumeTemplateId>(DEFAULT_TEMPLATE_ID);
  const [previewId, setPreviewId] = useState<ResumeTemplateId>(DEFAULT_TEMPLATE_ID);
  const [filter, setFilter] = useState<TemplateCategory>("all");
  const visibleTemplates = useMemo(() => templates.filter((template) => filter === "all" || template.category === filter), [filter]);
  const activePreview = templates.find((template) => template.id === previewId) || templates[0];

  useEffect(() => {
    const stored = window.localStorage.getItem(SELECTED_TEMPLATE_STORAGE_KEY);
    const normalized = normalizeTemplateId(stored);
    setSelectedId(normalized);
    setPreviewId(normalized);
  }, []);

  function selectTemplate(templateId: ResumeTemplateId) {
    setSelectedId(templateId);
    setPreviewId(templateId);
    window.localStorage.setItem(SELECTED_TEMPLATE_STORAGE_KEY, templateId);
  }

  function openStudio() {
    window.location.href = `/${locale}/studio`;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                "focus-ring rounded-full border px-3 py-1.5 text-xs font-medium transition",
                filter === item.id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              {pick(locale, item.label)}
            </button>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleTemplates.map((template) => {
            const selected = selectedId === template.id;
            const previewing = previewId === template.id;
            return (
              <Card key={template.id} className={cn("overflow-hidden p-4 transition hover:-translate-y-0.5 hover:border-primary/40", selected && "border-primary bg-primary/5")}>
                <button type="button" onClick={() => setPreviewId(template.id)} className="focus-ring relative mb-4 block h-56 w-full rounded-xl border border-border bg-background p-3 text-start transition hover:border-primary/50">
                  {selected && (
                    <span className="absolute end-3 top-3 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                  <ResumeTemplatePreview templateId={template.id} locale={locale} compact />
                </button>
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{pick(locale, template.name)}</h3>
                      <p className="text-xs capitalize text-muted-foreground">{template.category}</p>
                    </div>
                    <Badge tone={selected ? "primary" : previewing ? "success" : "muted"}>{selected ? selectedLabel : template.tags[0]}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="success">{atsLabel}</Badge>
                    <Badge>{pdfLabel}</Badge>
                    {template.rtlReady && <Badge tone="primary">{rtlLabel}</Badge>}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button type="button" variant="secondary" size="sm" onClick={() => setPreviewId(template.id)}>
                      <Eye className="h-3.5 w-3.5" /> {previewLabel}
                    </Button>
                    <Button type="button" size="sm" onClick={() => selectTemplate(template.id)}>
                      {selected ? selectedLabel : useLabel}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
        <Card className="p-5">
          <div className="mb-4 flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <LayoutTemplate className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold">{pick(locale, copy.previewTitle)}</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">{pick(locale, copy.previewHint)}</p>
            </div>
          </div>
          <div className="mb-4 overflow-hidden rounded-xl border border-border bg-background p-3">
            <ResumeTemplatePreview templateId={previewId} locale={locale} compact />
          </div>
          <div className="rounded-xl bg-secondary p-3">
            <p className="text-xs text-muted-foreground">{pick(locale, copy.templateChoice)}</p>
            <p className="mt-1 text-sm font-semibold">{pick(locale, activePreview.name)}</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={() => selectTemplate(previewId)}>{pick(locale, copy.selectedForStudio)}</Button>
            <Button type="button" size="sm" onClick={openStudio}>{pick(locale, copy.openStudio)}</Button>
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold">{pick(locale, templateTips.title)}</h2>
          <div className="mt-4 space-y-4 text-sm leading-6 text-muted-foreground">
            {templateTips.items.map((item) => <p key={pick(locale, item)}>{pick(locale, item)}</p>)}
          </div>
        </Card>
      </aside>
    </div>
  );
}
