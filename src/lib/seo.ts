import type { Metadata } from "next";
import type { Locale } from "@/i18n/routing";
import type { LocalizedText } from "./types";
import { pick } from "./types";

const siteName = "ApplyKit AI";
const defaultUrl = "https://applykit-ai.local";

export const pageSeo = {
  home: {
    title: { en: "ApplyKit AI — Bilingual AI Resume Builder", ar: "ApplyKit AI — منشئ سيرة ذاتية ثنائي اللغة" },
    description: {
      en: "Build job-specific resumes, LinkedIn summaries, cover letters, ATS reviews, and application kits in English and Arabic.",
      ar: "أنشئ سيرة ذاتية مخصصة لكل وظيفة، LinkedIn، خطاب تقديم، مراجعة ATS، وحزمة تقديم بالعربية والإنجليزية."
    },
    path: ""
  },
  studio: {
    title: { en: "AI Studio — Build Your Resume", ar: "استوديو AI — بناء السيرة الذاتية" },
    description: {
      en: "Answer focused AI interview questions, improve your CV live, match it to a job description, and export a clean application kit.",
      ar: "أجب على أسئلة AI مركزة، حسّن سيرتك مباشرة، طابقها مع وصف الوظيفة، وصدّر حزمة تقديم نظيفة."
    },
    path: "/studio"
  },
  templates: {
    title: { en: "Resume Templates — ATS and RTL-ready", ar: "قوالب السيرة — جاهزة لـ ATS و RTL" },
    description: {
      en: "Preview and select practical resume templates for tech, ATS, Arabic, executive, and graduate applications.",
      ar: "عاين واختر قوالب عملية للسيرة التقنية، ATS، العربية، التنفيذية، والخريجين."
    },
    path: "/templates"
  },
  dashboard: {
    title: { en: "Application Dashboard", ar: "لوحة ملفات التقديم" },
    description: {
      en: "Manage saved resume versions, application kits, ATS scores, job match status, and exports from one workspace.",
      ar: "أدر نسخ السيرة، حزم التقديم، درجات ATS، مطابقة الوظيفة، والتصدير من مساحة واحدة."
    },
    path: "/dashboard"
  },
  pricing: {
    title: { en: "Pricing — ApplyKit AI", ar: "الأسعار — ApplyKit AI" },
    description: {
      en: "Simple pricing for AI resume building, job matching, cover letters, LinkedIn output, and application kits.",
      ar: "تسعير بسيط لبناء السيرة بالذكاء الاصطناعي، مطابقة الوظائف، خطابات التقديم، LinkedIn، وحزم التقديم."
    },
    path: "/pricing"
  },
  billing: {
    title: { en: "Billing — ApplyKit AI", ar: "الفوترة — ApplyKit AI" },
    description: {
      en: "Manage your ApplyKit AI plan, usage limits, subscription access, and billing actions.",
      ar: "أدر خطة ApplyKit AI، حدود الاستخدام، الاشتراك، وإجراءات الفوترة."
    },
    path: "/billing"
  },
  auth: {
    title: { en: "Account — Sync Your Resume Versions", ar: "الحساب — مزامنة نسخ السيرة" },
    description: {
      en: "Sign in or create an account to sync resume versions and application kits to the database.",
      ar: "سجّل الدخول أو أنشئ حسابًا لمزامنة نسخ السيرة وحزم التقديم مع قاعدة البيانات."
    },
    path: "/auth"
  },
  results: {
    title: { en: "Results and Resume Improvements", ar: "النتائج وتحسين السيرة" },
    description: {
      en: "See realistic before-and-after resume improvements and responsible success metrics for ApplyKit AI.",
      ar: "شاهد تحسينات واقعية قبل وبعد ومؤشرات نجاح مسؤولة لـ ApplyKit AI."
    },
    path: "/results"
  },
  faq: {
    title: { en: "FAQ — ApplyKit AI", ar: "الأسئلة الشائعة — ApplyKit AI" },
    description: {
      en: "Answers about Arabic support, ATS review, AI chat, PDF export, privacy, and job tailoring.",
      ar: "إجابات حول دعم العربية، مراجعة ATS، الشات، تصدير PDF، الخصوصية، وتخصيص السيرة للوظيفة."
    },
    path: "/faq"
  },
  privacy: {
    title: { en: "Privacy Policy — ApplyKit AI", ar: "سياسة الخصوصية — ApplyKit AI" },
    description: {
      en: "Understand how ApplyKit AI handles local-first saving, account sync, and production data responsibilities.",
      ar: "افهم كيف يتعامل ApplyKit AI مع الحفظ المحلي، مزامنة الحساب، ومسؤوليات بيانات الإنتاج."
    },
    path: "/privacy"
  },
  terms: {
    title: { en: "Terms — ApplyKit AI", ar: "الشروط — ApplyKit AI" },
    description: {
      en: "Terms for using ApplyKit AI as a resume, LinkedIn, cover letter, and ATS optimization workspace.",
      ar: "شروط استخدام ApplyKit AI كمساحة عمل للسيرة، LinkedIn، خطاب التقديم، وتحسين ATS."
    },
    path: "/terms"
  }
} satisfies Record<string, { title: LocalizedText; description: LocalizedText; path: string }>;

export function getSiteUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || defaultUrl).replace(/\/$/, "");
}

export function buildPageMetadata(locale: Locale, key: keyof typeof pageSeo): Metadata {
  const page = pageSeo[key];
  const baseUrl = getSiteUrl();
  const localizedPath = `/${locale}${page.path}`;
  const title = pick(locale, page.title);
  const description = pick(locale, page.description);

  return {
    title,
    description,
    applicationName: siteName,
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: localizedPath,
      languages: {
        en: `/en${page.path}`,
        ar: `/ar${page.path}`
      }
    },
    openGraph: {
      type: "website",
      siteName,
      title,
      description,
      locale: locale === "ar" ? "ar" : "en_US",
      url: localizedPath
    },
    twitter: {
      card: "summary_large_image",
      title,
      description
    }
  };
}
