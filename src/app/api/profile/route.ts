import { NextResponse } from "next/server";
import { normalizeEmail, normalizePreferredLocale, normalizePreferredTheme, publicUser, requireCurrentUser, serializeAuthUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { readJsonBody, serverError, validationError } from "@/lib/server/http";
import { ensureDatabaseSchema } from "@/lib/server/schema";

interface ProfileUpdateBody {
  name?: string;
  email?: string;
  preferredLocale?: string;
  preferredTheme?: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  plan: string;
  role: string;
  preferred_locale?: string | null;
  preferred_theme?: string | null;
  created_at: string;
}

export async function PATCH(request: Request) {
  try {
    const user = await requireCurrentUser();
    const body = await readJsonBody<ProfileUpdateBody>(request);
    const name = body.name?.trim() || user.name;
    const email = normalizeEmail(body.email || user.email);
    const preferredLocale = normalizePreferredLocale(body.preferredLocale);
    const preferredTheme = normalizePreferredTheme(body.preferredTheme);

    if (name.length < 2) return validationError("Name must be at least 2 characters.");
    if (!email || !email.includes("@")) return validationError("Enter a valid email address.");

    await ensureDatabaseSchema();

    const sql = getSql();
    if (email !== user.email) {
      const existing = (await sql`select id from auth_users where email = ${email} and id <> ${user.id} limit 1`) as { id: string }[];
      if (existing.length) return validationError("This email is already used by another account.", 409);
    }

    const rows = (await sql`
      update auth_users
      set name = ${name},
          email = ${email},
          preferred_locale = ${preferredLocale},
          preferred_theme = ${preferredTheme},
          updated_at = now()
      where id = ${user.id}
      returning id, name, email, plan, role, preferred_locale, preferred_theme, created_at
    `) as UserRow[];

    return NextResponse.json({ user: publicUser(serializeAuthUser(rows[0])) });
  } catch (error) {
    return serverError(error);
  }
}
