import type { Locale } from "@/i18n/routing";
import type { ResumeDraft } from "@/lib/types";

interface LocalAssistantInput {
  locale: Locale;
  sectionId?: keyof ResumeDraft;
  section: string;
  prompt: string;
  currentValue: string;
  draft: Partial<ResumeDraft>;
}

const directEditFields: Array<keyof ResumeDraft> = ["fullName", "email", "phone", "linkedin", "location", "language"];

export function buildLocalAssistantReply({ locale, sectionId, section, prompt, currentValue, draft }: LocalAssistantInput) {
  const base = currentValue.trim() || prompt.trim();
  const targetRole = draft.targetRole || "the target role";
  const jobDescription = draft.jobDescription || "the target job description";
  const shouldPreserveValue = Boolean(sectionId && directEditFields.includes(sectionId));
  const languagePack = {
    en: {
      reply: [
        `I can improve the ${section} section, but I will stay inside the resume-building scope.`,
        shouldPreserveValue ? "This field is factual, so I will not rewrite it unless you provide a correction." : "Use measurable impact, relevant keywords, and clear action verbs.",
        `Target role context: ${targetRole}.`
      ].join("\n"),
      suggestedValue: shouldPreserveValue
        ? currentValue
        : base
          ? `${base}\n- Refined for ${targetRole}: add measurable impact and match keywords from the target job description.`
          : `Add a concise, measurable statement for ${targetRole} and align it with: ${jobDescription.slice(0, 160)}.`
    },
    ar: {
      reply: [
        `سأحسّن قسم ${section} فقط ضمن سياق بناء السيرة الذاتية.`,
        shouldPreserveValue ? "هذا الحقل يعتمد على بيانات حقيقية، لذلك لن أعيد صياغته إلا إذا زوّدتني بتصحيح واضح." : "استخدم أثرًا قابلًا للقياس، كلمات مرتبطة بالوظيفة، وأفعالًا واضحة.",
        `سياق الدور المستهدف: ${targetRole}.`
      ].join("\n"),
      suggestedValue: shouldPreserveValue
        ? currentValue
        : base
          ? `${base}\n- تحسين مقترح لدور ${targetRole}: أضف أثرًا قابلًا للقياس واربطه بكلمات الوصف الوظيفي.`
          : `أضف جملة مختصرة وقابلة للقياس لدور ${targetRole} واربطها بهذا السياق: ${jobDescription.slice(0, 160)}.`
    }
  };

  return languagePack[locale];
}
