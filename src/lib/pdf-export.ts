import { buildApplicationKitText, buildCoverLetterParagraphs, buildLinkedInVariants, buildSummary } from "./resume";
import type { ApplicationMetadata, ResumeDraft, ResumeTemplateId } from "./types";

interface PdfExportInput {
  draft: ResumeDraft;
  metadata: ApplicationMetadata;
  locale: "en" | "ar";
  templateId: ResumeTemplateId;
  atsScore: number;
  jobMatch: number;
  missingKeywords: string[];
  fileName: string;
}

type DocumentKind = "resume" | "cover" | "kit";

const sidebarTemplates = new Set<ResumeTemplateId>(["modern-tech", "developer-focus", "arabic-professional"]);
const compactTemplates = new Set<ResumeTemplateId>(["compact-ats", "fresh-graduate"]);
const accentTemplates = new Set<ResumeTemplateId>(["creative-profile", "product-manager"]);

export function exportResumePdf(input: PdfExportInput) {
  openPrintDocument({
    title: `${input.fileName}-resume`,
    locale: input.locale,
    html: buildResumeHtml(input),
    documentClass: documentClass("resume", input.templateId)
  });
}

export function exportCoverLetterPdf(input: PdfExportInput) {
  openPrintDocument({
    title: `${input.fileName}-cover-letter`,
    locale: input.locale,
    html: buildCoverLetterHtml(input),
    documentClass: documentClass("cover", input.templateId)
  });
}

export function exportApplicationKitPdf(input: PdfExportInput) {
  openPrintDocument({
    title: `${input.fileName}-application-kit`,
    locale: input.locale,
    html: buildApplicationKitHtml(input),
    documentClass: documentClass("kit", input.templateId)
  });
}

function openPrintDocument({ title, locale, html, documentClass }: { title: string; locale: "en" | "ar"; html: string; documentClass: string }) {
  if (typeof window === "undefined") return;

  const printWindow = window.open("", "_blank", "noopener,noreferrer,width=920,height=1200");
  if (!printWindow) {
    window.print();
    return;
  }

  printWindow.document.open();
  printWindow.document.write(`<!doctype html>
<html lang="${locale}" dir="${locale === "ar" ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>${pdfStyles()}</style>
</head>
<body>
  <main class="pdf-page ${documentClass}">${html}</main>
  <script>
    window.addEventListener('load', () => {
      window.focus();
      setTimeout(() => window.print(), 280);
    });
  </script>
</body>
</html>`);
  printWindow.document.close();
}

function buildResumeHtml(input: PdfExportInput) {
  const { draft, locale, templateId } = input;
  const summary = buildSummary(draft, locale);
  const skills = uniqueItems(splitItems(draft.skills)).slice(0, 18);
  const achievements = splitItems(draft.achievements).slice(0, 7);
  const projects = splitItems(draft.projects).slice(0, 4);
  const contact = contactItems(draft);

  if (sidebarTemplates.has(templateId)) {
    return `
      <aside class="resume-sidebar">
        <div class="avatar">${escapeHtml(getInitials(draft.fullName))}</div>
        <h1>${escapeHtml(draft.fullName)}</h1>
        <p class="role">${escapeHtml(draft.targetRole)}</p>
        ${miniSection(label(locale, "contact"), contact.map((item) => `<p>${escapeHtml(item)}</p>`).join(""))}
        ${miniSection(label(locale, "skills"), chipList(skills, "dark"))}
      </aside>
      <section class="resume-main">
        ${section(label(locale, "summary"), `<p>${escapeHtml(summary)}</p>`)}
        ${section(label(locale, "experience"), experienceHtml(draft, achievements, locale))}
        ${section(label(locale, "projects"), listHtml(projects.length ? projects : [draft.projects]))}
        ${section(label(locale, "education"), `<p>${escapeHtml(draft.education)}</p>`)}
      </section>`;
  }

  if (compactTemplates.has(templateId)) {
    return `
      <header class="resume-header compact-header">
        <div>
          <p class="eyebrow">${escapeHtml(draft.targetRole)}</p>
          <h1>${escapeHtml(draft.fullName)}</h1>
        </div>
        <p class="contact-line">${contact.map(escapeHtml).join(" · ")}</p>
      </header>
      <div class="compact-grid">
        <main>
          ${section(label(locale, "summary"), `<p>${escapeHtml(summary)}</p>`)}
          ${section(label(locale, "experience"), experienceHtml(draft, achievements, locale))}
          ${section(label(locale, "projects"), listHtml(projects.length ? projects : [draft.projects]))}
        </main>
        <aside>
          ${section(label(locale, "skills"), chipList(skills, "neutral"))}
          ${section(label(locale, "education"), `<p>${escapeHtml(draft.education)}</p>`)}
        </aside>
      </div>`;
  }

  if (accentTemplates.has(templateId)) {
    return `
      <header class="resume-header accent-header">
        <p class="eyebrow">${escapeHtml(draft.targetRole)}</p>
        <h1>${escapeHtml(draft.fullName)}</h1>
        <p class="contact-line">${contact.map(escapeHtml).join(" · ")}</p>
      </header>
      <section class="highlight-strip">
        <div><strong>${escapeHtml(draft.experience)}</strong><span>${locale === "ar" ? "خبرة" : "Experience"}</span></div>
        <div><strong>${skills.length}</strong><span>${locale === "ar" ? "مهارة" : "Skills"}</span></div>
        <div><strong>${projects.length || 1}</strong><span>${locale === "ar" ? "مشاريع" : "Projects"}</span></div>
      </section>
      ${section(label(locale, "summary"), `<p>${escapeHtml(summary)}</p>`)}
      ${section(label(locale, "skills"), chipList(skills, "neutral"))}
      ${section(label(locale, "experience"), experienceHtml(draft, achievements, locale))}
      ${section(label(locale, "projects"), listHtml(projects.length ? projects : [draft.projects]))}
      ${section(label(locale, "education"), `<p>${escapeHtml(draft.education)}</p>`)}
    `;
  }

  return `
    <header class="resume-header">
      <p class="eyebrow">${escapeHtml(draft.targetRole)}</p>
      <h1>${escapeHtml(draft.fullName)}</h1>
      <p class="contact-line">${contact.map(escapeHtml).join(" · ")}</p>
    </header>
    ${section(label(locale, "summary"), `<p>${escapeHtml(summary)}</p>`)}
    ${section(label(locale, "skills"), chipList(skills, "neutral"))}
    ${section(label(locale, "experience"), experienceHtml(draft, achievements, locale))}
    ${section(label(locale, "projects"), listHtml(projects.length ? projects : [draft.projects]))}
    ${section(label(locale, "education"), `<p>${escapeHtml(draft.education)}</p>`)}
  `;
}

function buildCoverLetterHtml({ draft, metadata, locale }: PdfExportInput) {
  const paragraphs = buildCoverLetterParagraphs(draft, metadata, locale);
  const company = metadata.targetCompany || (locale === "ar" ? "الشركة المستهدفة" : "Target company");

  return `
    <header class="letter-header">
      <div>
        <p class="eyebrow">${locale === "ar" ? "خطاب تقديم" : "Cover Letter"}</p>
        <h1>${escapeHtml(draft.fullName)}</h1>
        <p>${escapeHtml(draft.targetRole)}</p>
      </div>
      <div class="letter-contact">
        ${contactItems(draft).map((item) => `<p>${escapeHtml(item)}</p>`).join("")}
      </div>
    </header>
    <p class="date">${new Date().toLocaleDateString(locale === "ar" ? "ar" : "en", { year: "numeric", month: "long", day: "numeric" })}</p>
    <p class="company">${escapeHtml(company)}</p>
    <article class="letter-body">
      ${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br />")}</p>`).join("")}
    </article>
  `;
}

function buildApplicationKitHtml(input: PdfExportInput) {
  const linkedin = buildLinkedInVariants(input.draft, input.locale)[0];
  const kitText = buildApplicationKitText(input);
  const missing = input.missingKeywords.length ? input.missingKeywords : [input.locale === "ar" ? "لا توجد فجوات أساسية" : "No critical gaps"];

  return `
    <header class="kit-header">
      <p class="eyebrow">${input.locale === "ar" ? "حزمة التقديم" : "Application Kit"}</p>
      <h1>${escapeHtml(input.draft.fullName)}</h1>
      <p>${escapeHtml(input.draft.targetRole)} · ${escapeHtml(input.metadata.targetCompany || (input.locale === "ar" ? "شركة غير محددة" : "No company selected"))}</p>
    </header>
    <section class="kit-metrics">
      <div><strong>${input.atsScore}</strong><span>ATS</span></div>
      <div><strong>${input.jobMatch}%</strong><span>${input.locale === "ar" ? "تطابق الوظيفة" : "Job match"}</span></div>
      <div><strong>${missing.length}</strong><span>${input.locale === "ar" ? "كلمات مفقودة" : "Missing keywords"}</span></div>
    </section>
    ${section(input.locale === "ar" ? "متابعة التقديم" : "Application tracking", trackingHtml(input))}
    ${section(label(input.locale, "summary"), `<p>${escapeHtml(buildSummary(input.draft, input.locale))}</p>`)}
    ${section(input.locale === "ar" ? "الكلمات المفقودة" : "Missing keywords", chipList(uniqueItems(missing), "neutral"))}
    ${section("LinkedIn", linkedin ? `<p><strong>${escapeHtml(linkedin.headline)}</strong></p><p>${escapeHtml(linkedin.about)}</p>` : "")}
    ${section(input.locale === "ar" ? "خطاب التقديم" : "Cover letter", buildCoverLetterParagraphs(input.draft, input.metadata, input.locale).map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br />")}</p>`).join(""))}
    <details class="raw-kit"><summary>${input.locale === "ar" ? "النص الكامل" : "Full text snapshot"}</summary><pre>${escapeHtml(kitText)}</pre></details>
  `;
}


function trackingHtml(input: PdfExportInput) {
  const metadata = input.metadata;
  const labels = input.locale === "ar"
    ? { source: "المصدر", applied: "تاريخ التقديم", interview: "المقابلة", follow: "المتابعة", recruiter: "مسؤول التوظيف", next: "الإجراء التالي", empty: "غير محدد" }
    : { source: "Source", applied: "Applied", interview: "Interview", follow: "Follow-up", recruiter: "Recruiter", next: "Next action", empty: "Not set" };
  const recruiter = [metadata.recruiterName, metadata.recruiterEmail].filter(Boolean).join(" · ");
  const rows = [
    [labels.source, metadata.jobSource],
    [labels.applied, metadata.appliedDate],
    [labels.interview, metadata.interviewDate],
    [labels.follow, metadata.followUpDate],
    [labels.recruiter, recruiter],
    [labels.next, metadata.nextAction]
  ];

  return `<div class="tracking-grid">${rows.map(([labelText, value]) => `<div><strong>${escapeHtml(labelText)}</strong><span>${escapeHtml(value || labels.empty)}</span></div>`).join("")}</div>`;
}

function documentClass(kind: DocumentKind, templateId: ResumeTemplateId) {
  return `${kind}-document document-template-${templateId}`;
}

function section(title: string, body: string) {
  return `<section class="pdf-section"><h2>${escapeHtml(title)}</h2>${body}</section>`;
}

function miniSection(title: string, body: string) {
  return `<section class="mini-section"><h2>${escapeHtml(title)}</h2>${body}</section>`;
}

function experienceHtml(draft: ResumeDraft, achievements: string[], locale: "en" | "ar") {
  const company = locale === "ar" ? "خبرة عملية" : "Professional experience";
  return `
    <div class="experience-row">
      <div><strong>${escapeHtml(draft.targetRole)}</strong><p>${escapeHtml(company)}</p></div>
      <span>${escapeHtml(draft.experience)}</span>
    </div>
    ${listHtml(achievements.length ? achievements : [draft.achievements])}
  `;
}

function listHtml(items: string[]) {
  return `<ul>${items.filter(Boolean).map((item) => `<li>${escapeHtml(item.replace(/^[-•]\s*/, ""))}</li>`).join("")}</ul>`;
}

function chipList(items: string[], tone: "neutral" | "dark") {
  return `<div class="chips ${tone}">${items.map((item, index) => `<span data-index="${index}">${escapeHtml(item)}</span>`).join("")}</div>`;
}

function splitItems(value: string) {
  return value.split(/[\n,;•]+/).map((item) => item.trim()).filter(Boolean);
}

function uniqueItems(items: string[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = item.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function contactItems(draft: ResumeDraft) {
  return [draft.location, draft.email, draft.phone, draft.linkedin].map((item) => item.trim()).filter(Boolean);
}

function label(locale: "en" | "ar", key: "contact" | "skills" | "summary" | "experience" | "projects" | "education") {
  const labels = {
    en: { contact: "Contact", skills: "Skills", summary: "Professional Summary", experience: "Experience", projects: "Projects", education: "Education" },
    ar: { contact: "التواصل", skills: "المهارات", summary: "الملخص المهني", experience: "الخبرة العملية", projects: "المشاريع", education: "التعليم" }
  };

  return labels[locale][key];
}

function escapeHtml(value: string) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getInitials(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  return parts.length ? parts.slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") : "CV";
}

function pdfStyles() {
  return `
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    :root { --accent: #5b4dff; --accent-soft: #eef0ff; --ink: #071a33; --muted: #64748b; --line: #dbe3f1; --sidebar: #071a33; }
    body { margin: 0; background: #eef2f7; color: var(--ink); font-family: Inter, Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    html[dir="rtl"] body { font-family: Tajawal, Arial, sans-serif; }
    .pdf-page { width: 210mm; min-height: 297mm; margin: 0 auto; background: white; padding: 16mm; box-shadow: 0 24px 70px rgba(7,26,51,.12); }
    .document-template-modern-tech { --accent: #5b4dff; --accent-soft: #eef0ff; --sidebar: #071a33; }
    .document-template-developer-focus { --accent: #2563eb; --accent-soft: #eaf2ff; --sidebar: #06142a; }
    .document-template-arabic-professional { --accent: #5b4dff; --accent-soft: #f0edff; --sidebar: #111827; }
    .document-template-executive-clean { --accent: #334155; --accent-soft: #f1f5f9; --sidebar: #0f172a; }
    .document-template-compact-ats { --accent: #1d4ed8; --accent-soft: #eff6ff; --sidebar: #0f172a; }
    .document-template-fresh-graduate { --accent: #7c3aed; --accent-soft: #f3e8ff; --sidebar: #2e1065; }
    .document-template-creative-profile { --accent: #db2777; --accent-soft: #fdf2f8; --sidebar: #500724; }
    .document-template-product-manager { --accent: #0f766e; --accent-soft: #ecfdf5; --sidebar: #042f2e; }
    .resume-document.document-template-modern-tech,
    .resume-document.document-template-developer-focus,
    .resume-document.document-template-arabic-professional { display: grid; grid-template-columns: 72mm 1fr; gap: 0; padding: 0; overflow: hidden; }
    html[dir="rtl"] .resume-document.document-template-modern-tech,
    html[dir="rtl"] .resume-document.document-template-developer-focus,
    html[dir="rtl"] .resume-document.document-template-arabic-professional { grid-template-columns: 1fr 72mm; }
    .resume-sidebar { background: var(--sidebar); color: white; padding: 16mm 10mm; min-height: 297mm; }
    html[dir="rtl"] .resume-sidebar { grid-column: 2; grid-row: 1; }
    html[dir="rtl"] .resume-main { grid-column: 1; grid-row: 1; }
    .resume-sidebar h1 { margin: 0; font-size: 22px; line-height: 1.15; }
    .resume-sidebar .role { color: rgba(255,255,255,.68); margin: 6px 0 24px; }
    .resume-main { padding: 16mm 14mm; }
    .avatar { width: 58px; height: 58px; border-radius: 999px; background: rgba(255,255,255,.11); display: grid; place-items: center; font-weight: 800; margin-bottom: 14px; }
    .resume-header { border-bottom: 1px solid var(--line); padding-bottom: 14px; margin-bottom: 18px; }
    .compact-header { display: grid; grid-template-columns: 1fr 72mm; gap: 16px; align-items: end; }
    html[dir="rtl"] .compact-header { grid-template-columns: 72mm 1fr; }
    .accent-header { border: 1px solid var(--line); border-radius: 18px; padding: 14mm; background: linear-gradient(135deg, var(--accent-soft), #fff); }
    .highlight-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 12px 0 4px; }
    .highlight-strip div { border: 1px solid var(--line); border-radius: 14px; padding: 10px; background: #fff; }
    .highlight-strip strong { display: block; color: var(--accent); font-size: 17px; }
    .highlight-strip span { color: var(--muted); font-size: 9px; text-transform: uppercase; letter-spacing: .08em; }
    .compact-grid { display: grid; grid-template-columns: 1fr 62mm; gap: 10mm; }
    html[dir="rtl"] .compact-grid { grid-template-columns: 62mm 1fr; }
    html[dir="rtl"] .compact-grid main { grid-column: 2; grid-row: 1; }
    html[dir="rtl"] .compact-grid aside { grid-column: 1; grid-row: 1; }
    .eyebrow { margin: 0 0 6px; color: var(--accent); font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: .18em; }
    h1 { margin: 0; font-size: 31px; letter-spacing: -.03em; line-height: 1.1; }
    h2 { margin: 20px 0 8px; padding-bottom: 5px; border-bottom: 1px solid var(--accent); color: var(--ink); font-size: 12px; text-transform: uppercase; letter-spacing: .08em; }
    .resume-sidebar h2, .mini-section h2 { color: rgba(255,255,255,.72); border-bottom-color: rgba(255,255,255,.22); }
    p, li { font-size: 11.25px; line-height: 1.7; }
    ul { margin: 8px 0 0; padding-inline-start: 18px; }
    .contact-line, .letter-contact, .date, .company { color: var(--muted); font-size: 10.5px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chips span { border-radius: 7px; padding: 5px 7px; font-size: 9.5px; line-height: 1; }
    .chips.dark span { background: rgba(255,255,255,.1); color: rgba(255,255,255,.86); }
    .chips.neutral span { background: var(--accent-soft); color: var(--ink); border: 1px solid rgba(91,77,255,.08); }
    .experience-row { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 8px; }
    .experience-row p { margin: 3px 0 0; color: var(--accent); }
    .experience-row span { color: var(--muted); font-size: 10px; }
    .letter-header { display: flex; justify-content: space-between; gap: 24px; border-bottom: 1px solid var(--line); padding-bottom: 18px; margin-bottom: 28px; }
    .cover-document { border-top: 8px solid var(--accent); }
    .letter-body { margin-top: 26px; }
    .letter-body p { margin-bottom: 16px; font-size: 12px; }
    .kit-document { border-top: 8px solid var(--accent); }
    .kit-header { border-bottom: 1px solid var(--line); padding-bottom: 18px; margin-bottom: 18px; }
    .kit-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 18px 0; }
    .kit-metrics div { border: 1px solid var(--line); border-radius: 14px; padding: 12px; text-align: center; background: var(--accent-soft); }
    .kit-metrics strong { display: block; color: var(--accent); font-size: 24px; }
    .kit-metrics span { color: var(--muted); font-size: 10px; }
    .tracking-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
    .tracking-grid div { border: 1px solid var(--line); border-radius: 12px; padding: 10px; background: var(--accent-soft); }
    .tracking-grid strong { display: block; color: var(--muted); font-size: 10px; margin-bottom: 4px; }
    .tracking-grid span { font-size: 12px; }
    .raw-kit { margin-top: 18px; color: var(--muted); }
    .raw-kit pre { white-space: pre-wrap; font-size: 8.5px; line-height: 1.45; }
    @media print { body { background: white; } .pdf-page { margin: 0; box-shadow: none; width: 210mm; min-height: 297mm; } }
  `;
}
