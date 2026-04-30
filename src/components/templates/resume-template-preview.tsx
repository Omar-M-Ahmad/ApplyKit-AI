import type { ReactNode } from "react";
import { BarChart3, Briefcase, Code2, GraduationCap, Mail, MapPin, Phone, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Locale } from "@/i18n/routing";
import { studioCopy } from "@/lib/content";
import { buildSummary, defaultDraft, getInitials } from "@/lib/resume";
import type { ResumeDraft, ResumeTemplateId } from "@/lib/types";
import { getTextDirection, pick } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ResumeTemplatePreviewProps {
  locale: Locale;
  templateId: ResumeTemplateId;
  draft?: ResumeDraft;
  compact?: boolean;
  printArea?: boolean;
}

export function ResumeTemplatePreview({ locale, templateId, draft = defaultDraft, compact = false, printArea = false }: ResumeTemplatePreviewProps) {
  switch (templateId) {
    case "compact-ats":
      return <CompactAtsTemplate locale={locale} draft={draft} compact={compact} printArea={printArea} />;
    case "executive-clean":
      return <ExecutiveTemplate locale={locale} draft={draft} compact={compact} printArea={printArea} />;
    case "arabic-professional":
      return <ArabicProfessionalTemplate locale={locale} draft={draft} compact={compact} printArea={printArea} />;
    case "fresh-graduate":
      return <FreshGraduateTemplate locale={locale} draft={draft} compact={compact} printArea={printArea} />;
    case "creative-profile":
      return <CreativeTemplate locale={locale} draft={draft} compact={compact} printArea={printArea} />;
    case "product-manager":
      return <ProductManagerTemplate locale={locale} draft={draft} compact={compact} printArea={printArea} />;
    case "developer-focus":
      return <DeveloperFocusTemplate locale={locale} draft={draft} compact={compact} printArea={printArea} />;
    default:
      return <ModernTechTemplate locale={locale} draft={draft} compact={compact} printArea={printArea} />;
  }
}

function ModernTechTemplate({ locale, draft, compact, printArea }: TemplateProps) {
  const copy = studioCopy.resume;
  const skills = uniqueItems(draft.skills).slice(0, compact ? 5 : 9);

  return (
    <Shell locale={locale} compact={compact} printArea={printArea}>
      <div className={cn("flex", compact ? "min-h-full" : "min-h-180")}> 
        <aside className={cn("bg-[#071A33] text-white", compact ? "w-[38%] p-3" : "w-1/3 p-6")}> 
          <Avatar compact={compact} initials={getInitials(draft.fullName)} />
          <h1 className={cn("font-bold", compact ? "text-sm" : "text-xl")}>{draft.fullName}</h1>
          <p className={cn("text-white/70", compact ? "mt-0.5 text-[9px]" : "mt-1 text-sm")}>{draft.targetRole}</p>
          <SmallTitle light compact={compact}>{pick(locale, copy.contact)}</SmallTitle>
          <ContactList draft={draft} light compact={compact} />
          <SmallTitle light compact={compact}>{pick(locale, copy.skills)}</SmallTitle>
          <ChipList items={skills} light />
        </aside>
        <main className={cn("flex-1", compact ? "p-3" : "p-7")}> 
          <ResumeSections locale={locale} draft={draft} compact={compact} />
        </main>
      </div>
    </Shell>
  );
}

function ExecutiveTemplate({ locale, draft, compact, printArea }: TemplateProps) {
  return (
    <Shell locale={locale} compact={compact} printArea={printArea}>
      <div className={compact ? "p-4" : "p-8"}>
        <header className="border-b-2 border-primary pb-4">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">{draft.targetRole}</p>
          <h1 className={cn("mt-2 font-extrabold tracking-tight", compact ? "text-lg" : "text-4xl")}>{draft.fullName}</h1>
          <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
            <span>{draft.location}</span><span>{draft.email}</span><span>{draft.phone}</span><span>{draft.linkedin}</span>
          </div>
        </header>
        <div className={compact ? "mt-3" : "mt-6 grid gap-6 md:grid-cols-[0.68fr_0.32fr]"}>
          <main><ResumeSections locale={locale} draft={draft} compact={compact} /></main>
          {!compact && (
            <aside className="rounded-2xl bg-secondary/70 p-4">
              <SmallTitle compact={compact}>{pick(locale, studioCopy.resume.skills)}</SmallTitle>
              <ChipList items={uniqueItems(draft.skills).slice(0, 10)} />
              <SmallTitle compact={compact}>{pick(locale, studioCopy.resume.contact)}</SmallTitle>
              <ContactList draft={draft} compact={compact} />
            </aside>
          )}
        </div>
      </div>
    </Shell>
  );
}

function ArabicProfessionalTemplate({ draft, compact, printArea }: TemplateProps) {
  return (
    <Shell locale="ar" compact={compact} printArea={printArea} forceRtl>
      <div className={cn("grid", compact ? "grid-cols-[0.58fr_0.42fr]" : "min-h-180 grid-cols-[0.62fr_0.38fr]")}> 
        <main className={compact ? "p-3" : "p-7"}>
          <ResumeSections locale="ar" draft={draft} compact={compact} />
        </main>
        <aside className={cn("bg-[#071A33] text-white", compact ? "p-3" : "p-6")}> 
          <Avatar compact={compact} initials={getInitials(draft.fullName)} />
          <h1 className={cn("font-bold", compact ? "text-sm" : "text-xl")}>{draft.fullName}</h1>
          <p className="mt-1 text-xs text-white/70">{draft.targetRole}</p>
          <SmallTitle light compact={compact}>{studioCopy.resume.contact.ar}</SmallTitle>
          <ContactList draft={draft} light compact={compact} />
          <SmallTitle light compact={compact}>{studioCopy.resume.skills.ar}</SmallTitle>
          <div className="space-y-1 text-[10px] text-white/80">
            {uniqueItems(draft.skills).slice(0, compact ? 4 : 8).map((skill, index) => <p key={`${skill}-${index}`}>• {skill}</p>)}
          </div>
        </aside>
      </div>
    </Shell>
  );
}

function CreativeTemplate({ locale, draft, compact, printArea }: TemplateProps) {
  const copy = studioCopy.resume;
  return (
    <Shell locale={locale} compact={compact} printArea={printArea}>
      <div className={compact ? "p-4" : "p-8"}>
        <header className="rounded-3xl bg-primary/10 p-5">
          <div className="flex items-center gap-4">
            <Avatar compact={compact} initials={getInitials(draft.fullName)} accent />
            <div>
              <h1 className={cn("font-extrabold", compact ? "text-lg" : "text-3xl")}>{draft.fullName}</h1>
              <p className="mt-1 text-sm text-primary">{draft.targetRole}</p>
            </div>
          </div>
          {!compact && <p className="mt-4 text-xs leading-6 text-muted-foreground">{buildSummary(draft, locale)}</p>}
        </header>
        <div className="mt-5 grid gap-5 md:grid-cols-[0.38fr_0.62fr]">
          <aside>
            <SmallTitle compact={compact}>{pick(locale, copy.contact)}</SmallTitle>
            <ContactList draft={draft} compact={compact} />
            <SmallTitle compact={compact}>{pick(locale, copy.skills)}</SmallTitle>
            <ChipList items={uniqueItems(draft.skills).slice(0, compact ? 4 : 8)} />
          </aside>
          <main>
            <ResumeSections locale={locale} draft={draft} compact={compact} hideSummary={!compact} />
          </main>
        </div>
      </div>
    </Shell>
  );
}

function CompactAtsTemplate({ locale, draft, compact, printArea }: TemplateProps) {
  const copy = studioCopy.resume;
  return (
    <Shell locale={locale} compact={compact} printArea={printArea} plain>
      <div className={compact ? "p-4" : "p-8"}>
        <header className="text-center">
          <h1 className={cn("font-extrabold", compact ? "text-lg" : "text-3xl")}>{draft.fullName}</h1>
          <p className="mt-1 text-sm text-primary">{draft.targetRole}</p>
          <p className="mt-2 text-[11px] text-muted-foreground">{draft.location} • {draft.email} • {draft.phone} • {draft.linkedin}</p>
        </header>
        <SmallTitle compact={compact}>{pick(locale, copy.summary)}</SmallTitle>
        <p className={cn("text-muted-foreground", compact ? "line-clamp-3 text-[10px] leading-4" : "text-xs leading-6")}>{buildSummary(draft, locale)}</p>
        <SmallTitle compact={compact}>{pick(locale, copy.skills)}</SmallTitle>
        <p className="text-xs leading-6 text-muted-foreground">{uniqueItems(draft.skills).join(" • ")}</p>
        <ResumeSections locale={locale} draft={draft} compact={compact} hideSummary />
      </div>
    </Shell>
  );
}

function FreshGraduateTemplate({ locale, draft, compact, printArea }: TemplateProps) {
  const copy = studioCopy.resume;
  return (
    <Shell locale={locale} compact={compact} printArea={printArea}>
      <div className={compact ? "p-4" : "p-8"}>
        <header className="grid gap-4 rounded-3xl border border-primary/20 bg-secondary/60 p-5 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><GraduationCap className="h-7 w-7" /></div>
          <div>
            <h1 className={cn("font-extrabold", compact ? "text-lg" : "text-3xl")}>{draft.fullName}</h1>
            <p className="mt-1 text-sm text-primary">{draft.targetRole}</p>
          </div>
        </header>
        <div className="mt-5 grid gap-5 md:grid-cols-[0.44fr_0.56fr]">
          <aside>
            <SmallTitle compact={compact}>{pick(locale, copy.education)}</SmallTitle>
            <p className="text-xs leading-6 text-muted-foreground">{draft.education}</p>
            <SmallTitle compact={compact}>{pick(locale, copy.skills)}</SmallTitle>
            <ChipList items={uniqueItems(draft.skills).slice(0, compact ? 5 : 10)} />
          </aside>
          <main>
            <ResumeSections locale={locale} draft={draft} compact={compact} hideSummary />
          </main>
        </div>
      </div>
    </Shell>
  );
}

function ProductManagerTemplate({ locale, draft, compact, printArea }: TemplateProps) {
  const copy = studioCopy.resume;
  return (
    <Shell locale={locale} compact={compact} printArea={printArea}>
      <div className={compact ? "p-4" : "p-8"}>
        <header className="rounded-3xl bg-[#101827] p-6 text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-white/55">Product Impact</p>
              <h1 className={cn("mt-2 font-extrabold", compact ? "text-lg" : "text-3xl")}>{draft.fullName}</h1>
              <p className="mt-1 text-sm text-white/70">{draft.targetRole}</p>
            </div>
            <BarChart3 className="h-9 w-9 text-white/70" />
          </div>
          {!compact && <p className="mt-4 text-xs leading-6 text-white/70">{buildSummary(draft, locale)}</p>}
        </header>
        <div className="mt-5 grid gap-5 md:grid-cols-[0.35fr_0.65fr]">
          <aside>
            <SmallTitle compact={compact}>{pick(locale, copy.skills)}</SmallTitle>
            <ChipList items={uniqueItems(draft.skills).slice(0, compact ? 4 : 8)} />
            <SmallTitle compact={compact}>{pick(locale, copy.contact)}</SmallTitle>
            <ContactList draft={draft} compact={compact} />
          </aside>
          <main><ResumeSections locale={locale} draft={draft} compact={compact} hideSummary /></main>
        </div>
      </div>
    </Shell>
  );
}

function DeveloperFocusTemplate({ locale, draft, compact, printArea }: TemplateProps) {
  const copy = studioCopy.resume;
  return (
    <Shell locale={locale} compact={compact} printArea={printArea}>
      <div className={compact ? "p-4" : "p-8"}>
        <header className="border-b border-border pb-5">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Code2 className="h-7 w-7" /></div>
            <div>
              <h1 className={cn("font-extrabold", compact ? "text-lg" : "text-3xl")}>{draft.fullName}</h1>
              <p className="mt-1 text-sm text-primary">{draft.targetRole}</p>
              <p className="mt-2 text-[11px] text-muted-foreground">{draft.location} • {draft.email} • {draft.linkedin}</p>
            </div>
          </div>
        </header>
        <div className="mt-5 grid gap-5 md:grid-cols-[0.32fr_0.68fr]">
          <aside className="rounded-2xl border border-border bg-secondary/40 p-4">
            <SmallTitle compact={compact}>{pick(locale, copy.skills)}</SmallTitle>
            <div className="space-y-1">
              {uniqueItems(draft.skills).slice(0, compact ? 5 : 12).map((skill, index) => <p key={`${skill}-${index}`} className="font-mono text-[10px] text-muted-foreground">{`>`} {skill}</p>)}
            </div>
          </aside>
          <main><ResumeSections locale={locale} draft={draft} compact={compact} /></main>
        </div>
      </div>
    </Shell>
  );
}

function ResumeSections({ locale, draft, compact, hideSummary = false }: { locale: Locale; draft: ResumeDraft; compact?: boolean; hideSummary?: boolean }) {
  const copy = studioCopy.resume;
  const bullets = compact ? copy.bullets.slice(0, 2) : copy.bullets;

  return (
    <div>
      {!hideSummary && (
        <section>
          <SmallTitle compact={compact}>{pick(locale, copy.summary)}</SmallTitle>
          <p className={cn("text-muted-foreground", compact ? "line-clamp-3 text-[10px] leading-4" : "text-xs leading-6")}>{buildSummary(draft, locale)}</p>
        </section>
      )}
      <section>
        <SmallTitle compact={compact}>{pick(locale, copy.experience)}</SmallTitle>
        <div className="mb-3">
          <div className="mb-1 flex justify-between gap-3">
            <h4 className={cn("font-semibold", compact ? "text-[10px]" : "text-xs")}>{draft.targetRole}</h4>
            <span className="text-[10px] text-muted-foreground">{draft.experience}</span>
          </div>
          <p className="mb-2 text-[10px] text-primary">{pick(locale, copy.currentCompany)}</p>
          <ul className={cn("space-y-1 text-muted-foreground", compact ? "text-[9px] leading-4" : "text-[10px] leading-5")}> 
            {bullets.map((bullet) => <li key={pick(locale, bullet)}>• {pick(locale, bullet)}</li>)}
          </ul>
        </div>
      </section>
      <section>
        <SmallTitle compact={compact}>{pick(locale, copy.projects)}</SmallTitle>
        <p className={cn("text-muted-foreground", compact ? "line-clamp-2 text-[10px] leading-4" : "text-xs leading-6")}>{draft.projects}</p>
      </section>
      <section>
        <SmallTitle compact={compact}>{pick(locale, copy.education)}</SmallTitle>
        <p className={cn("text-muted-foreground", compact ? "line-clamp-2 text-[10px] leading-4" : "text-xs leading-6")}>{draft.education}</p>
      </section>
      {!compact && <Badge tone="success"><Shield className="h-3.5 w-3.5" /> {pick(locale, copy.atsReady)}</Badge>}
    </div>
  );
}

function Shell({ locale, compact, printArea, forceRtl, plain, children }: { locale: Locale; compact?: boolean; printArea?: boolean; forceRtl?: boolean; plain?: boolean; children: ReactNode }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-border bg-card paper-shadow", printArea && "print-area", compact && "h-full shadow-none", plain && "border-muted shadow-none")} dir={forceRtl ? "rtl" : getTextDirection(locale)}>
      {children}
    </div>
  );
}

function SmallTitle({ children, light = false, compact = false }: { children: ReactNode; light?: boolean; compact?: boolean }) {
  return <h3 className={cn("mb-2 border-b pb-1 font-semibold", compact ? "mt-3 text-[10px]" : "mt-5 text-sm", light ? "border-white/20 text-white/60" : "border-primary text-foreground")}>{children}</h3>;
}

function Avatar({ initials, compact, accent = false }: { initials: string; compact?: boolean; accent?: boolean }) {
  return <div className={cn("mb-4 flex items-center justify-center rounded-full font-semibold", compact ? "h-12 w-12 text-sm" : "h-20 w-20 text-2xl", accent ? "bg-primary text-primary-foreground" : "bg-white/10 text-white")}>{initials}</div>;
}

function ContactList({ draft, light = false, compact = false }: { draft: ResumeDraft; light?: boolean; compact?: boolean }) {
  const items = [
    { icon: MapPin, value: draft.location },
    { icon: Mail, value: draft.email },
    { icon: Phone, value: draft.phone },
    { icon: Briefcase, value: draft.linkedin }
  ];

  return (
    <div className={cn("space-y-2", compact ? "text-[9px]" : "text-xs", light ? "text-white/80" : "text-muted-foreground")}>
      {items.map((item, index) => <p key={`${item.value}-${index}`} className="flex items-center gap-2"><item.icon className="h-3 w-3 shrink-0" /> <span className="truncate">{item.value}</span></p>)}
    </div>
  );
}

function ChipList({ items, light = false }: { items: string[]; light?: boolean }) {
  return <div className="flex flex-wrap gap-1.5">{items.map((item, index) => <span key={`${item}-${index}`} className={cn("rounded px-2 py-1 text-[10px]", light ? "bg-white/10 text-white/80" : "bg-secondary text-muted-foreground")}>{item}</span>)}</div>;
}

function splitItems(value: string) {
  return value.split(/[,\n]+/).map((item) => item.trim()).filter(Boolean);
}

function uniqueItems(value: string) {
  return Array.from(new Set(splitItems(value)));
}

interface TemplateProps {
  locale: Locale;
  draft: ResumeDraft;
  compact?: boolean;
  printArea?: boolean;
}
