"use client";

import { Check, Eye, LayoutTemplate, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog } from "@/components/ui/dialog";
import { ResumeTemplatePreview } from "@/components/templates/resume-template-preview";
import type { Locale } from "@/i18n/routing";
import { templateFilters, templateGridCopy } from "@/lib/copy";
import { templates, templateTips } from "@/lib/content";
import { SELECTED_TEMPLATE_STORAGE_KEY, DEFAULT_TEMPLATE_ID, normalizeTemplateId } from "@/lib/resume";
import type { ResumeTemplateId, TemplateCategory } from "@/lib/types";
import { pick } from "@/lib/types";
import { cn } from "@/lib/utils";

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
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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

  function previewTemplate(templateId: ResumeTemplateId) {
    setPreviewId(templateId);
    setIsPreviewOpen(true);
  }

  function openStudio(templateId = selectedId) {
    window.location.href = `/${locale}/studio?template=${templateId}`;
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm">
            {templateFilters.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  "focus-ring rounded-full border px-3 py-1.5 text-xs font-semibold transition",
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
              return (
                <Card key={template.id} className={cn("group overflow-hidden p-0 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-xl", selected && "border-primary bg-primary/5")}> 
                  <button type="button" onClick={() => previewTemplate(template.id)} className="focus-ring relative block h-64 w-full overflow-hidden bg-background p-3 text-start transition">
                    <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-card via-card/80 to-transparent p-3">
                      <Badge tone={selected ? "primary" : "muted"}>{selected ? pick(locale, templateGridCopy.selectedBadge) : template.tags[0]}</Badge>
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-card/90 text-primary shadow-sm transition group-hover:scale-105"><Eye className="h-4 w-4" /></span>
                    </div>
                    <div className="h-full origin-top scale-[0.86] rounded-xl pt-9 transition group-hover:scale-[0.88]">
                      <ResumeTemplatePreview templateId={template.id} locale={locale} compact />
                    </div>
                  </button>

                  <div className="space-y-4 p-4">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-sm font-bold">{pick(locale, template.name)}</h3>
                        {selected && <Check className="h-4 w-4 shrink-0 text-primary" />}
                      </div>
                      <p className="mt-2 min-h-10 text-xs leading-5 text-muted-foreground">{pick(locale, template.description)}</p>
                    </div>

                    <div className="rounded-xl bg-secondary/60 p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{pick(locale, templateGridCopy.bestFor)}</p>
                      <p className="mt-1 text-xs leading-5 text-foreground">{pick(locale, template.bestFor)}</p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Badge tone="success">{atsLabel}</Badge>
                      <Badge>{pdfLabel}</Badge>
                      {template.rtlReady && <Badge tone="primary">{rtlLabel}</Badge>}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Button type="button" variant="secondary" size="sm" onClick={() => previewTemplate(template.id)}>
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
          <Card className="overflow-hidden p-0">
            <div className="border-b border-border bg-secondary/40 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <LayoutTemplate className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold">{pick(locale, templateGridCopy.previewTitle)}</h2>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{pick(locale, templateGridCopy.previewHint)}</p>
                </div>
              </div>
            </div>
            <div className="p-5">
              <button type="button" onClick={() => setIsPreviewOpen(true)} className="focus-ring mb-4 block w-full overflow-hidden rounded-xl border border-border bg-background p-3 text-start transition hover:border-primary/50">
                <ResumeTemplatePreview templateId={previewId} locale={locale} compact />
              </button>
              <div className="rounded-xl bg-secondary p-3">
                <p className="text-xs text-muted-foreground">{pick(locale, templateGridCopy.templateChoice)}</p>
                <p className="mt-1 text-sm font-semibold">{pick(locale, activePreview.name)}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{pick(locale, activePreview.description)}</p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <Button type="button" variant="secondary" size="sm" onClick={() => selectTemplate(previewId)}>{pick(locale, templateGridCopy.selectedForStudio)}</Button>
                <Button type="button" size="sm" onClick={() => openStudio(previewId)}>{pick(locale, templateGridCopy.openStudio)}</Button>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold"><Sparkles className="h-4 w-4 text-primary" /> {pick(locale, templateTips.title)}</h2>
            <div className="mt-4 space-y-4 text-sm leading-6 text-muted-foreground">
              {templateTips.items.map((item) => <p key={pick(locale, item)}>{pick(locale, item)}</p>)}
            </div>
          </Card>
        </aside>
      </div>

      <Dialog
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        title={pick(locale, activePreview.name)}
        description={`${pick(locale, templateGridCopy.previewDialogHint)} ${pick(locale, activePreview.description)}`}
        closeLabel={pick(locale, templateGridCopy.closePreview)}
        footer={
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {activePreview.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}
              {activePreview.rtlReady && <Badge tone="primary">{rtlLabel}</Badge>}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" onClick={() => selectTemplate(previewId)}>{pick(locale, templateGridCopy.selectedForStudio)}</Button>
              <Button type="button" onClick={() => openStudio(previewId)}>{pick(locale, templateGridCopy.openStudio)}</Button>
            </div>
          </div>
        }
      >
        <div className="mx-auto max-w-[230mm] rounded-2xl bg-background p-3 shadow-inner sm:p-5">
          <ResumeTemplatePreview templateId={previewId} locale={locale} />
        </div>
      </Dialog>
    </>
  );
}
