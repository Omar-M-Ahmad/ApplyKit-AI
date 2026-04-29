/**
 * AI Chat API Route
 *
 * Purpose:
 * - Receives the active resume section, user request, and full resume draft.
 * - Keeps the assistant strictly focused on CV, LinkedIn, cover letter, and ATS work.
 * - Applies lightweight abuse protection before calling an external AI provider.
 */
import { NextResponse } from "next/server";
import { buildLocalAssistantReply } from "@/lib/ai-local";
import type { Locale } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/server/auth";
import { readJsonBody, serverError } from "@/lib/server/http";
import { getClientIp, rateLimit, rateLimitError } from "@/lib/server/rate-limit";
import type { AiChatResponse, ApplicationMetadata, ResumeDraft } from "@/lib/types";

interface ChatRequestBody {
  locale?: Locale;
  sectionId?: keyof ResumeDraft;
  section?: string;
  prompt?: string;
  currentValue?: string;
  draft?: Partial<ResumeDraft>;
  metadata?: Partial<ApplicationMetadata>;
  versionName?: string;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    const limiter = rateLimit({
      key: user ? `ai-chat:${user.id}` : `ai-chat:${getClientIp(request)}`,
      limit: user ? 80 : 20,
      windowMs: 60 * 60 * 1000
    });

    if (!limiter.allowed) return rateLimitError(limiter.resetAt);

    const body = await readJsonBody<ChatRequestBody>(request);
    const locale = normalizeLocale(body.locale);
    const section = body.section || "resume section";
    const sectionId = body.sectionId;
    const prompt = body.prompt || "Improve this resume section";
    const currentValue = body.currentValue || "";
    const draft = body.draft || {};
    const metadata = body.metadata || {};
    const versionName = body.versionName || "Main resume";

    const fallback = buildLocalAssistantReply({ locale, sectionId, section, prompt, currentValue, draft });
    const fallbackResponse: AiChatResponse = {
      reply: fallback.reply,
      suggestedValue: fallback.suggestedValue,
      nextSectionId: getNextSectionId(sectionId),
      source: "local"
    };
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(fallbackResponse);
    }

    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              {
                text: buildPrompt({ locale, sectionId, section, prompt, currentValue, draft, metadata, versionName })
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 750,
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) {
      return NextResponse.json(fallbackResponse);
    }

    const data = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    const parsed = parseAiJson(rawText);

    if (!parsed?.reply) {
      return NextResponse.json(fallbackResponse);
    }

    return NextResponse.json({
      reply: parsed.reply,
      suggestedValue: parsed.suggestedValue || fallback.suggestedValue,
      nextSectionId: getNextSectionId(sectionId),
      source: "gemini"
    } satisfies AiChatResponse);
  } catch (error) {
    return serverError(error);
  }
}

function normalizeLocale(locale?: Locale): Locale {
  return locale === "ar" ? "ar" : "en";
}

function buildPrompt({ locale, sectionId, section, prompt, currentValue, draft, metadata, versionName }: Required<Pick<ChatRequestBody, "locale" | "section" | "prompt" | "currentValue">> & Pick<ChatRequestBody, "sectionId" | "draft" | "metadata" | "versionName">) {
  const outputLanguage = {
    en: "English",
    ar: "Arabic"
  }[locale];

  return [
    "You are ApplyKit AI, a specialized career application assistant.",
    "Your scope is strictly: CV/resume, LinkedIn profile, cover letter, ATS review, and job-description matching.",
    "If the user asks anything unrelated, politely redirect them back to the current resume task.",
    "Do not invent fake experience, employers, education, dates, or metrics.",
    "Improve only the active section unless the user explicitly asks for a broader review.",
    `Output language: ${outputLanguage}.`,
    `Active field id: ${sectionId || "unknown"}.`,
    `Active section label: ${section}.`,
    `User request: ${prompt}.`,
    `Current value: ${currentValue}.`,
    `Active application version: ${versionName || "Main resume"}.`,
    `Application metadata JSON: ${JSON.stringify(metadata || {}).slice(0, 1200)}.`,
    `Full resume draft JSON: ${JSON.stringify(draft).slice(0, 3500)}.`,
    "Return valid JSON only with this exact shape:",
    JSON.stringify({
      reply: "Short explanation of what you improved and one next focused question.",
      suggestedValue: "Replacement value for the active field only. Keep it concise and usable inside the CV."
    })
  ].join("\n");
}

function parseAiJson(rawText?: string) {
  if (!rawText) return null;

  try {
    return JSON.parse(rawText) as Partial<Pick<AiChatResponse, "reply" | "suggestedValue">>;
  } catch {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    try {
      return JSON.parse(jsonMatch[0]) as Partial<Pick<AiChatResponse, "reply" | "suggestedValue">>;
    } catch {
      return null;
    }
  }
}

function getNextSectionId(sectionId?: keyof ResumeDraft) {
  const flow: Array<keyof ResumeDraft> = [
    "fullName",
    "targetRole",
    "experience",
    "location",
    "email",
    "phone",
    "linkedin",
    "skills",
    "projects",
    "education",
    "language",
    "jobDescription",
    "achievements",
    "careerGoal"
  ];
  const index = sectionId ? flow.indexOf(sectionId) : -1;
  return index >= 0 ? flow[index + 1] : undefined;
}
