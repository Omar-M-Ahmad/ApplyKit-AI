import { NextResponse } from "next/server";
import { attachSessionCookie, createSession, normalizeEmail, publicUser, serializeAuthUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { validationError, serverError } from "@/lib/server/http";
import { verifyPassword } from "@/lib/server/password";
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
  created_at: string;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginBody;
    const email = normalizeEmail(body.email || "");
    const password = body.password || "";

    if (!email || !password) return validationError("Email and password are required.");

    await ensureDatabaseSchema();

    const sql = getSql();
    const rows = (await sql`
      select id, name, email, password_hash, plan, created_at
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
