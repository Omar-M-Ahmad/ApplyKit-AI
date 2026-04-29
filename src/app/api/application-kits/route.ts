import { NextResponse } from "next/server";
import { createId, getCurrentUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { readJsonBody, serverError, validationError } from "@/lib/server/http";
import { ensureDatabaseSchema } from "@/lib/server/schema";

interface SaveApplicationKitBody {
  versionId?: string;
  title?: string;
  content?: string;
  snapshot?: unknown;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return validationError("Authentication is required.", 401);

    const body = await readJsonBody<SaveApplicationKitBody>(request);
    const content = body.content?.trim() || "";
    const title = body.title?.trim() || "Application kit";

    if (!content) return validationError("Application kit content is required.");

    await ensureDatabaseSchema();

    const sql = getSql();
    const id = createId();
    const snapshotJson = JSON.stringify(body.snapshot || {});

    await sql`
      insert into application_kits (id, user_id, resume_version_id, title, content, snapshot)
      values (${id}, ${user.id}, ${body.versionId || null}, ${title}, ${content}, ${snapshotJson}::jsonb)
    `;

    return NextResponse.json({ id });
  } catch (error) {
    return serverError(error);
  }
}
