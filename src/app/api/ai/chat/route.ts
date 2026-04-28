import { NextResponse } from "next/server";
import { buildLocalAssistantReply } from "@/lib/ai-local";
import type { Locale } from "@/i18n/routing";

interface ChatRequestBody {
  locale?: Locale;
  section?: string;
  prompt?: string;
  currentValue?: string;
  draft?: Record<string, string>;
}

export async function POST(request: Request) {
  const body = (await request.json()) as ChatRequestBody;
  const locale = body.locale === "ar" ? "ar" : "en";
  const section = body.section || "resume section";
  const prompt = body.prompt || "Improve this resume section";
  const currentValue = body.currentValue || "";

  const fallbackReply = buildLocalAssistantReply({ locale, section, prompt, currentValue });
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json({ reply: fallbackReply, source: "local" });
  }

  try {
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
                text: buildPrompt({ locale, section, prompt, currentValue, draft: body.draft || {} })
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.45,
          maxOutputTokens: 650
        }
      })
    });

    if (!response.ok) {
      return NextResponse.json({ reply: fallbackReply, source: "local" });
    }

    const data = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();

    return NextResponse.json({ reply: reply || fallbackReply, source: reply ? "gemini" : "local" });
  } catch {
    return NextResponse.json({ reply: fallbackReply, source: "local" });
  }
}

function buildPrompt({ locale, section, prompt, currentValue, draft }: Required<Pick<ChatRequestBody, "locale" | "section" | "prompt" | "currentValue">> & { draft: Record<string, string> }) {
  const outputLanguage = locale === "ar" ? "Arabic" : "English";

  return [
    `You are ApplyKit AI, a professional resume and job application assistant.`,
    `Output language: ${outputLanguage}.`,
    `Current section: ${section}.`,
    `User request: ${prompt}.`,
    `Current value: ${currentValue}.`,
    `Resume context: ${JSON.stringify(draft).slice(0, 2500)}.`,
    `Rules: be practical, concise, ATS-aware, honest, and do not promise hiring. Prefer measurable impact. Keep technical terms readable. Return direct suggestions only.`
  ].join("\n");
}
