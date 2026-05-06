"use client";

import { Check, Eye, FileCheck2, LayoutTemplate, Sparkles } from "lucide-react";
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

/**
 * Template gallery.
 *
 * Purpose:
 * - Removes the heavy side preview and replaces it with a light gallery-first selection flow.
 * - Keeps template state in localStorage so the authenticated Studio can read the chosen layout.
 * - Uses a dialog only when the user asks for a deeper preview, keeping browsing fast on mobile.
 */
export function TemplatesGrid({ locale, useLabel, previewLabel, selectedLabel, atsLabel, pdfLabel, rtlLabel }: TemplatesGridProps) {
  const [selectedId, setSelectedId] = useState<ResumeTemplateId>(DEFAULT_TEMPLATE_ID);
  const [previewId, setPreviewId] = useState<ResumeTemplateId>(DEFAULT_TEMPLATE_ID);
  const [filter, setFilter] = useState<TemplateCategory>("all");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const visibleTemplates = useMemo(() => templates.filter((template) => filter === "all" || template.category === filter), [filter]);
  const activePreview = templates.find((template) => template.id === previewId) || templates[0];
  const selectedTemplate = templates.find((template) => template.id === selectedId) || templates[0];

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
      <div className="space-y-6">
        <Card className="overflow-hidden p-0">
          <div className="grid gap-0 lg:grid-cols-[1fr_1.35fr]">
            <div className="bg-[#071A33] p-6 text-white sm:p-8">
              <Badge className="bg-white/10 text-white"><LayoutTemplate className="h-3.5 w-3.5" /> {pick(locale, templateGridCopy.previewTitle)}</Badge>
              <h2 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">{pick(locale, selectedTemplate.name)}</h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-white/70">{pick(locale, selectedTemplate.description)}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Badge tone="success">{atsLabel}</Badge>
                <Badge>{pdfLabel}</Badge>
                {selectedTemplate.rtlReady && <Badge tone="primary">{rtlLabel}</Badge>}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Button type="button" onClick={() => openStudio(selectedId)}>{pick(locale, templateGridCopy.openStudio)}</Button>
                <Button type="button" variant="secondary" onClick={() => previewTemplate(selectedId)}>{previewLabel}</Button>
              </div>
            </div>
            <div className="grid gap-4 bg-secondary/35 p-5 sm:grid-cols-3 sm:p-6">
              {templateTips.items.slice(0, 3).map((item, index) => (
                <div key={pick(locale, item)} className="rounded-2xl border border-border bg-card p-4">
                  <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    {index === 0 ? <FileCheck2 className="h-4 w-4" /> : index === 1 ? <Sparkles className="h-4 w-4" /> : <LayoutTemplate className="h-4 w-4" />}
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">{pick(locale, item)}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>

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
              <Card key={template.id} className={cn("group overflow-hidden p-0 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl", selected && "border-primary bg-primary/5 shadow-md")}>
                <button type="button" onClick={() => previewTemplate(template.id)} className="focus-ring relative block h-70 w-full overflow-hidden bg-background p-3 text-start transition">
                  <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-gradient-to-b from-card via-card/85 to-transparent p-3">
                    <Badge tone={selected ? "primary" : "muted"}>{selected ? pick(locale, templateGridCopy.selectedBadge) : template.tags[0]}</Badge>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-card/95 text-primary shadow-sm transition group-hover:scale-105"><Eye className="h-4 w-4" /></span>
                  </div>
                  <div className="h-full origin-top scale-[0.9] rounded-xl pt-9 transition group-hover:scale-[0.92]">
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
