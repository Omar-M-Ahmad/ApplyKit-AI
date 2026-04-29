import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { planLimitError, readJsonBody, serverError, validationError } from "@/lib/server/http";
import { getPlanDefinition, normalizePlanId } from "@/lib/plans";
import { ensureDatabaseSchema } from "@/lib/server/schema";
import { emptyApplicationMetadata, normalizeResumeDraft, normalizeResumeVersions } from "@/lib/resume";
import type { ApplicationMetadata, ResumeDraft, ResumeVersion } from "@/lib/types";

interface ResumeVersionRow {
  id: string;
  name: string;
  draft: unknown;
  metadata: unknown;
  created_at: string;
  updated_at: string;
}

interface SaveVersionsBody {
  versions?: ResumeVersion[];
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return validationError("Authentication is required.", 401);

    await ensureDatabaseSchema();

    const sql = getSql();
    const rows = (await sql`
      select id, name, draft, metadata, created_at, updated_at
      from resume_versions
      where user_id = ${user.id}
      order by updated_at desc
    `) as ResumeVersionRow[];

    return NextResponse.json({ versions: rows.map(rowToVersion) });
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return validationError("Authentication is required.", 401);

    const body = await readJsonBody<SaveVersionsBody>(request);
    const versions = normalizeResumeVersions(body.versions || []).map((version) => ({
      ...version,
      draft: normalizeResumeDraft(version.draft),
      metadata: { ...emptyApplicationMetadata, ...version.metadata }
    }));

    if (!versions.length) return validationError("At least one resume version is required.");

    await ensureDatabaseSchema();

    const sql = getSql();
    const plan = getPlanDefinition(normalizePlanId(user.plan));
    const existing = (await sql`select id from resume_versions where user_id = ${user.id}`) as { id: string }[];

    if (plan.maxResumeVersions !== null && versions.length > plan.maxResumeVersions && versions.length > existing.length) {
      return planLimitError("Resume version limit reached for your current plan.");
    }

    const incomingIds = new Set(versions.map((version) => version.id));

    for (const row of existing) {
      if (!incomingIds.has(row.id)) {
        await sql`delete from resume_versions where id = ${row.id} and user_id = ${user.id}`;
      }
    }

    for (const version of versions) {
      const createdAt = safeIsoDate(version.createdAt);
      const updatedAt = safeIsoDate(version.updatedAt);
      const draftJson = JSON.stringify(version.draft);
      const metadataJson = JSON.stringify(version.metadata);

      await sql`
        insert into resume_versions (id, user_id, name, draft, metadata, created_at, updated_at)
        values (${version.id}, ${user.id}, ${version.name}, ${draftJson}::jsonb, ${metadataJson}::jsonb, ${createdAt}, ${updatedAt})
        on conflict (id) do update
        set name = excluded.name,
            draft = excluded.draft,
            metadata = excluded.metadata,
            updated_at = excluded.updated_at
        where resume_versions.user_id = ${user.id}
      `;
    }

    const rows = (await sql`
      select id, name, draft, metadata, created_at, updated_at
      from resume_versions
      where user_id = ${user.id}
      order by updated_at desc
    `) as ResumeVersionRow[];

    return NextResponse.json({ versions: rows.map(rowToVersion) });
  } catch (error) {
    return serverError(error);
  }
}

function rowToVersion(row: ResumeVersionRow): ResumeVersion {
  return {
    id: row.id,
    name: row.name,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    draft: normalizeResumeDraft(row.draft as Partial<ResumeDraft>),
    metadata: { ...emptyApplicationMetadata, ...(row.metadata as Partial<ApplicationMetadata>) }
  };
}

function safeIsoDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}
