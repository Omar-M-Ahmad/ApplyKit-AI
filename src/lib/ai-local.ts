import type { Locale } from "@/i18n/routing";

interface LocalAssistantInput {
  locale: Locale;
  section: string;
  prompt: string;
  currentValue: string;
}

export function buildLocalAssistantReply({ locale, section, prompt, currentValue }: LocalAssistantInput) {
  const wantsArabic = locale === "ar" || /عربي|العربية|ترجم/.test(prompt);
  const base = currentValue.trim() || prompt.trim();

  if (wantsArabic) {
    return [
      `تحسين مقترح لقسم ${section}:`,
      base
        ? `حوّل هذه النقطة إلى صياغة أكثر قوة: ${base}. اربطها بنتيجة قابلة للقياس، واذكر التقنية أو السياق الوظيفي بوضوح.`
        : "ابدأ بجملة واضحة تشرح الدور، ثم أضف نتيجة رقمية أو أثرًا عمليًا، ثم اربطها بمتطلبات الوظيفة.",
      "نصيحة ATS: أضف الكلمات المفتاحية من الوصف الوظيفي بدون حشو أو تكرار."
    ].join("\n")
  }

  return [
    `Suggested improvement for ${section}:`,
    base
      ? `Rewrite this into a stronger result-driven bullet: ${base}. Tie it to measurable impact, technical scope, and business outcome.`
      : "Start with a clear action, add a measurable result, then connect it to the target role.",
    "ATS note: Add job-description keywords naturally, not as a keyword dump."
  ].join("\n");
}
