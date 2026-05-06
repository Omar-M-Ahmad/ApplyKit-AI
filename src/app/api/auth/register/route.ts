import { NextResponse } from "next/server";
import { attachSessionCookie, createId, createSession, normalizeEmail, publicUser, serializeAuthUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { readJsonBody, serverError, validationError } from "@/lib/server/http";
import { hashPassword } from "@/lib/server/password";
import { ensureDatabaseSchema } from "@/lib/server/schema";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";

interface RegisterBody {
  name?: string;
  email?: string;
  password?: string;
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

export async function POST(request: Request) {
  try {
    const limiter = rateLimit({ key: `auth:register:${getClientIp(request)}`, limit: 12, windowMs: 15 * 60 * 1000 });
    if (!limiter.allowed) return validationError("Too many registration attempts. Try again shortly.", 429, "rate_limited");

    const body = await readJsonBody<RegisterBody>(request);
    const name = body.name?.trim() || "ApplyKit User";
    const email = normalizeEmail(body.email || "");
    const password = body.password || "";

    if (!email || !email.includes("@")) return validationError("Enter a valid email address.");
    if (password.length < 8) return validationError("Password must be at least 8 characters.");

    await ensureDatabaseSchema();

    const sql = getSql();
    const existing = (await sql`select id from auth_users where email = ${email} limit 1`) as { id: string }[];
    if (existing.length) return validationError("An account with this email already exists.", 409);

    const id = createId();
    const passwordHash = hashPassword(password);

    const rows = (await sql`
      insert into auth_users (id, name, email, password_hash)
      values (${id}, ${name}, ${email}, ${passwordHash})
      returning id, name, email, plan, role, preferred_locale, preferred_theme, created_at
    `) as UserRow[];

    const user = serializeAuthUser(rows[0]);
    const token = await createSession(user.id);
    const response = NextResponse.json({ user: publicUser(user) });
    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    return serverError(error);
  }
}
