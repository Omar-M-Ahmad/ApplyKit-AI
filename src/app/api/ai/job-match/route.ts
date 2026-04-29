/**
 * AI Job Match API Route
 *
 * Purpose:
 * - Performs a deeper AI-assisted comparison between the active resume draft and target job description.
 * - Falls back to deterministic local analysis when no Gemini API key is configured.
 * - Returns structured requirements, gaps, suggested bullets, and a tailored professional summary.
 */
import { NextResponse } from "next/server";
import type { Locale } from "@/i18n/routing";
import { buildLocalJobMatchAnalysis, normalizeApplicationMetadata, normalizeResumeDraft } from "@/lib/resume";
import type { ApplicationMetadata, JobGap, JobMatchAnalysis, JobRequirement, ResumeDraft } from "@/lib/types";

interface JobMatchRequestBody {
  locale?: Locale;
  draft?: Partial<ResumeDraft>;
  metadata?: Partial<ApplicationMetadata>;
  versionName?: string;
}

export async function POST(request: Request) {
  const body = (await request.json()) as JobMatchRequestBody;
  const locale = body.locale === "ar" ? "ar" : "en";
  const draft = normalizeResumeDraft(body.draft);
  const metadata = normalizeApplicationMetadata(body.metadata);
  const versionName = body.versionName || "Main resume";
  const fallback = buildLocalJobMatchAnalysis(draft, locale);
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || draft.jobDescription.trim().length < 40) {
    return NextResponse.json(fallback);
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
            parts: [{ text: buildJobMatchPrompt({ locale, draft, metadata, versionName }) }]
          }
        ],
        generationConfig: {
          temperature: 0.25,
          maxOutputTokens: 1300,
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) return NextResponse.json(fallback);

    const data = await response.json() as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    const parsed = parseAiJson(rawText);
    const normalized = normalizeAnalysis(parsed, fallback);

    return NextResponse.json({ ...normalized, source: "gemini" } satisfies JobMatchAnalysis);
  } catch {
    return NextResponse.json(fallback);
  }
}

function buildJobMatchPrompt({ locale, draft, metadata, versionName }: {
  locale: Locale;
  draft: ResumeDraft;
  metadata: ApplicationMetadata;
  versionName: string;
}) {
  const outputLanguage = locale === "ar" ? "Arabic" : "English";

  return [
    "You are ApplyKit AI, a specialized resume-to-job matching analyst.",
    "Compare the current resume draft against the target job description.",
    "Do not invent employers, education, dates, certifications, or fake metrics.",
    "Only recommend improvements the candidate can honestly adapt using their own real experience.",
    `Output language: ${outputLanguage}.`,
    `Active application version: ${versionName}.`,
    `Application metadata JSON: ${JSON.stringify(metadata).slice(0, 1000)}.`,
    `Resume draft JSON: ${JSON.stringify(draft).slice(0, 3500)}.`,
    "Return valid JSON only with this exact shape:",
    JSON.stringify({
      summary: "Brief direct analysis of alignment and next move.",
      matchScore: 78,
      mustHave: [
        { label: "Requirement", priority: "must", evidence: "Where it appears or why it is missing", present: true }
      ],
      niceToHave: [
        { label: "Optional requirement", priority: "nice", evidence: "Where it appears or why it is optional", present: false }
      ],
      gaps: [
        { label: "Gap", severity: "high", recommendation: "Concrete fix" }
      ],
      suggestedBullets: [
        "Bullet suggestion using action + scope + keyword + measurable result placeholder"
      ],
      tailoredSummary: "Improved professional summary aligned with the target job."
    })
  ].join("\n");
}

function parseAiJson(rawText?: string) {
  if (!rawText) return null;

  try {
    return JSON.parse(rawText) as Partial<JobMatchAnalysis>;
  } catch {
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    try {
      return JSON.parse(jsonMatch[0]) as Partial<JobMatchAnalysis>;
    } catch {
      return null;
    }
  }
}

function normalizeAnalysis(input: Partial<JobMatchAnalysis> | null, fallback: JobMatchAnalysis): JobMatchAnalysis {
  if (!input) return fallback;

  return {
    summary: toText(input.summary) || fallback.summary,
    matchScore: normalizeScore(input.matchScore, fallback.matchScore),
    mustHave: normalizeRequirements(input.mustHave, fallback.mustHave, "must"),
    niceToHave: normalizeRequirements(input.niceToHave, fallback.niceToHave, "nice"),
    gaps: normalizeGaps(input.gaps, fallback.gaps),
    suggestedBullets: normalizeStringArray(input.suggestedBullets, fallback.suggestedBullets),
    tailoredSummary: toText(input.tailoredSummary) || fallback.tailoredSummary,
    source: "local"
  };
}

function normalizeRequirements(input: unknown, fallback: JobRequirement[], priority: "must" | "nice") {
  if (!Array.isArray(input)) return fallback;

  const items = input
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const raw = item as Partial<JobRequirement>;
      const label = toText(raw.label);
      if (!label) return null;

      return {
        label,
        priority,
        evidence: toText(raw.evidence) || "No clear evidence provided.",
        present: Boolean(raw.present)
      } satisfies JobRequirement;
    })
    .filter(Boolean) as JobRequirement[];

  return items.length ? items.slice(0, 8) : fallback;
}

function normalizeGaps(input: unknown, fallback: JobGap[]) {
  if (!Array.isArray(input)) return fallback;

  const items = input
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const raw = item as Partial<JobGap>;
      const label = toText(raw.label);
      if (!label) return null;
      const severity = raw.severity === "low" || raw.severity === "medium" || raw.severity === "high" ? raw.severity : "medium";

      return {
        label,
        severity,
        recommendation: toText(raw.recommendation) || "Add this requirement inside a relevant achievement or project."
      } satisfies JobGap;
    })
    .filter(Boolean) as JobGap[];

  return items.length ? items.slice(0, 8) : fallback;
}

function normalizeStringArray(input: unknown, fallback: string[]) {
  if (!Array.isArray(input)) return fallback;
  const items = input.map((item) => toText(item)).filter(Boolean);
  return items.length ? items.slice(0, 6) : fallback;
}

function normalizeScore(value: unknown, fallback: number) {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(0, Math.min(100, Math.round(number)));
}

function toText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}
