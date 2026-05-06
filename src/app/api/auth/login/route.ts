import { NextResponse } from "next/server";
import { attachSessionCookie, createSession, normalizeEmail, publicUser, serializeAuthUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { readJsonBody, serverError, validationError } from "@/lib/server/http";
import { verifyPassword } from "@/lib/server/password";
import { getClientIp, rateLimit } from "@/lib/server/rate-limit";
import { ensureDatabaseSchema } from "@/lib/server/schema";

interface LoginBody {
  email?: string;
  password?: string;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  plan: string;
  role: string;
  preferred_locale?: string | null;
  preferred_theme?: string | null;
  created_at: string;
}

export async function POST(request: Request) {
  try {
    const limiter = rateLimit({ key: `auth:login:${getClientIp(request)}`, limit: 20, windowMs: 15 * 60 * 1000 });
    if (!limiter.allowed) return validationError("Too many login attempts. Try again shortly.", 429, "rate_limited");

    const body = await readJsonBody<LoginBody>(request);
    const email = normalizeEmail(body.email || "");
    const password = body.password || "";

    if (!email || !password) return validationError("Email and password are required.");

    await ensureDatabaseSchema();

    const sql = getSql();
    const rows = (await sql`
      select id, name, email, password_hash, plan, role, preferred_locale, preferred_theme, created_at
      from auth_users
      where email = ${email}
      limit 1
    `) as UserRow[];
    const userRow = rows[0];

    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return validationError("Invalid email or password.", 401);
    }

    const user = serializeAuthUser(userRow);
    const token = await createSession(user.id);
    const response = NextResponse.json({ user: publicUser(user) });
    attachSessionCookie(response, token);
    return response;
  } catch (error) {
    return serverError(error);
  }
}
