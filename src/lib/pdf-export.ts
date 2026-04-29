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

export function exportResumePdf(input: PdfExportInput) {
  openPrintDocument({
    title: `${input.fileName}-resume`,
    locale: input.locale,
    html: buildResumeHtml(input),
    documentClass: `resume-template-${input.templateId}`
  });
}

export function exportCoverLetterPdf(input: PdfExportInput) {
  openPrintDocument({
    title: `${input.fileName}-cover-letter`,
    locale: input.locale,
    html: buildCoverLetterHtml(input),
    documentClass: "cover-letter-template"
  });
}

export function exportApplicationKitPdf(input: PdfExportInput) {
  openPrintDocument({
    title: `${input.fileName}-application-kit`,
    locale: input.locale,
    html: buildApplicationKitHtml(input),
    documentClass: "application-kit-template"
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
      setTimeout(() => window.print(), 250);
    });
  </script>
</body>
</html>`);
  printWindow.document.close();
}

function buildResumeHtml({ draft, locale, templateId }: PdfExportInput) {
  const skills = splitItems(draft.skills);
  const achievements = splitItems(draft.achievements).slice(0, 6);
  const projects = splitItems(draft.projects).slice(0, 4);
  const summary = buildSummary(draft, locale);
  const contact = [draft.location, draft.email, draft.phone, draft.linkedin].filter(Boolean).map(escapeHtml).join(" · ");

  if (templateId === "modern-tech" || templateId === "developer-focus" || templateId === "arabic-professional") {
    return `
      <section class="resume-sidebar">
        <div class="avatar">${escapeHtml(getInitials(draft.fullName))}</div>
        <h1>${escapeHtml(draft.fullName)}</h1>
        <p class="role">${escapeHtml(draft.targetRole)}</p>
        <h2>${label(locale, "contact")}</h2>
        <p>${contact}</p>
        <h2>${label(locale, "skills")}</h2>
        <div class="chips">${skills.map((skill) => `<span>${escapeHtml(skill)}</span>`).join("")}</div>
      </section>
      <section class="resume-main">
        ${section(label(locale, "summary"), `<p>${escapeHtml(summary)}</p>`)}
        ${section(label(locale, "experience"), experienceHtml(draft, achievements, locale))}
        ${section(label(locale, "projects"), listHtml(projects.length ? projects : [draft.projects]))}
        ${section(label(locale, "education"), `<p>${escapeHtml(draft.education)}</p>`)}
      </section>`;
  }

  return `
    <header class="resume-header">
      <p class="eyebrow">${escapeHtml(draft.targetRole)}</p>
      <h1>${escapeHtml(draft.fullName)}</h1>
      <p class="contact-line">${contact}</p>
    </header>
    ${section(label(locale, "summary"), `<p>${escapeHtml(summary)}</p>`)}
    ${section(label(locale, "skills"), `<div class="chips neutral">${skills.map((skill) => `<span>${escapeHtml(skill)}</span>`).join("")}</div>`)}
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
        <h1>${escapeHtml(draft.fullName)}</h1>
        <p>${escapeHtml(draft.targetRole)}</p>
      </div>
      <div class="letter-contact">
        <p>${escapeHtml(draft.email)}</p>
        <p>${escapeHtml(draft.phone)}</p>
        <p>${escapeHtml(draft.linkedin)}</p>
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
    ${section(label(input.locale, "summary"), `<p>${escapeHtml(buildSummary(input.draft, input.locale))}</p>`)}
    ${section(input.locale === "ar" ? "الكلمات المفقودة" : "Missing keywords", `<div class="chips neutral">${missing.map((keyword) => `<span>${escapeHtml(keyword)}</span>`).join("")}</div>`)}
    ${section("LinkedIn", linkedin ? `<p><strong>${escapeHtml(linkedin.headline)}</strong></p><p>${escapeHtml(linkedin.about)}</p>` : "")}
    ${section(input.locale === "ar" ? "خطاب التقديم" : "Cover letter", buildCoverLetterParagraphs(input.draft, input.metadata, input.locale).map((paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, "<br />")}</p>`).join(""))}
    <details class="raw-kit"><summary>${input.locale === "ar" ? "النص الكامل" : "Full text snapshot"}</summary><pre>${escapeHtml(kitText)}</pre></details>
  `;
}

function section(title: string, body: string) {
  return `<section class="pdf-section"><h2>${escapeHtml(title)}</h2>${body}</section>`;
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

function splitItems(value: string) {
  return value.split(/[\n,;•]+/).map((item) => item.trim()).filter(Boolean);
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
    @page { size: A4; margin: 12mm; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #f5f7fb; color: #071a33; font-family: Inter, Arial, sans-serif; }
    html[dir="rtl"] body { font-family: Tajawal, Arial, sans-serif; }
    .pdf-page { width: 210mm; min-height: 297mm; margin: 0 auto; background: white; padding: 16mm; box-shadow: 0 24px 70px rgba(7,26,51,.12); }
    .resume-template-modern-tech, .resume-template-developer-focus, .resume-template-arabic-professional { display: grid; grid-template-columns: 72mm 1fr; gap: 0; padding: 0; overflow: hidden; }
    html[dir="rtl"] .resume-template-modern-tech, html[dir="rtl"] .resume-template-developer-focus, html[dir="rtl"] .resume-template-arabic-professional { grid-template-columns: 1fr 72mm; }
    .resume-sidebar { background: #071a33; color: white; padding: 16mm 10mm; min-height: 297mm; }
    .resume-sidebar h1 { margin: 0; font-size: 22px; line-height: 1.15; }
    .resume-sidebar .role { color: rgba(255,255,255,.68); margin: 6px 0 24px; }
    .resume-sidebar h2 { color: rgba(255,255,255,.65); border-color: rgba(255,255,255,.18); }
    .resume-main { padding: 16mm 14mm; }
    .avatar { width: 56px; height: 56px; border-radius: 999px; background: rgba(255,255,255,.11); display: grid; place-items: center; font-weight: 800; margin-bottom: 14px; }
    .resume-header { border-bottom: 1px solid #e3e8f2; padding-bottom: 14px; margin-bottom: 18px; }
    .eyebrow { margin: 0 0 6px; color: #5b4dff; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: .18em; }
    h1 { margin: 0; font-size: 32px; letter-spacing: -.03em; line-height: 1.1; }
    h2 { margin: 22px 0 8px; padding-bottom: 5px; border-bottom: 1px solid #5b4dff; font-size: 13px; text-transform: uppercase; letter-spacing: .08em; }
    p, li { font-size: 11.5px; line-height: 1.7; }
    ul { margin: 8px 0 0; padding-inline-start: 18px; }
    .contact-line, .letter-contact, .date, .company { color: #64748b; font-size: 11px; }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chips span { border-radius: 7px; background: rgba(255,255,255,.1); color: rgba(255,255,255,.86); padding: 5px 7px; font-size: 10px; }
    .chips.neutral span { background: #eef0ff; color: #071a33; }
    .experience-row { display: flex; justify-content: space-between; gap: 16px; margin-bottom: 8px; }
    .experience-row p { margin: 3px 0 0; color: #5b4dff; }
    .experience-row span { color: #64748b; font-size: 10px; }
    .letter-header { display: flex; justify-content: space-between; gap: 24px; border-bottom: 1px solid #e3e8f2; padding-bottom: 18px; margin-bottom: 28px; }
    .letter-body { margin-top: 26px; }
    .letter-body p { margin-bottom: 16px; font-size: 12px; }
    .kit-header { border-bottom: 1px solid #e3e8f2; padding-bottom: 18px; margin-bottom: 18px; }
    .kit-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin: 18px 0; }
    .kit-metrics div { border: 1px solid #e3e8f2; border-radius: 14px; padding: 12px; text-align: center; }
    .kit-metrics strong { display: block; color: #5b4dff; font-size: 24px; }
    .kit-metrics span { color: #64748b; font-size: 10px; }
    .raw-kit { margin-top: 18px; color: #64748b; }
    .raw-kit pre { white-space: pre-wrap; font-size: 9px; line-height: 1.5; }
    @media print { body { background: white; } .pdf-page { margin: 0; box-shadow: none; } }
  `;
}
