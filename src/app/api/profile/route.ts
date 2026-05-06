/**
 * Profile API route.
 *
 * Updates account identity and lightweight preferences for the authenticated user.
 * Language and theme can be autosaved from the settings screen, while name/email
 * still require an explicit save action for safer account changes.
 */
import { NextResponse } from "next/server";
import { getCurrentUser, normalizeEmail, normalizePreferredLocale, normalizePreferredTheme, publicUser, serializeAuthUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { readJsonBody, serverError, validationError } from "@/lib/server/http";
import { ensureDatabaseSchema } from "@/lib/server/schema";

interface ProfileBody {
  name?: string;
  email?: string;
  preferredLocale?: string;
  preferredTheme?: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  created_at: string;
  plan: string | null;
  role: string | null;
  preferred_locale?: string | null;
  preferred_theme?: string | null;
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return validationError("Authentication is required.", 401);

    return NextResponse.json({ user: publicUser(user) });
  } catch (error) {
    return serverError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return validationError("Authentication is required.", 401);

    const body = await readJsonBody<ProfileBody>(request);
    const name = typeof body.name === "string" ? body.name.trim() : user.name;
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : user.email;
    const preferredLocale = normalizePreferredLocale(body.preferredLocale || user.preferredLocale);
    const preferredTheme = normalizePreferredTheme(body.preferredTheme || user.preferredTheme);

    if (!name || name.length < 2) return validationError("Name must be at least 2 characters.");
    if (!email || !email.includes("@")) return validationError("Enter a valid email address.");

    await ensureDatabaseSchema();
    const sql = getSql();
    const duplicate = (await sql`
      select id from auth_users
      where email = ${email} and id <> ${user.id}
      limit 1
    `) as Array<{ id: string }>;

    if (duplicate.length) return validationError("This email is already used by another account.", 409);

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
