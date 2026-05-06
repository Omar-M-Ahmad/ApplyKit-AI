/**
 * Password API route.
 *
 * Changes the authenticated user's password after verifying the current one.
 */
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { readJsonBody, serverError, validationError } from "@/lib/server/http";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { ensureDatabaseSchema } from "@/lib/server/schema";

interface PasswordBody {
  currentPassword?: string;
  newPassword?: string;
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return validationError("Authentication is required.", 401);

    const body = await readJsonBody<PasswordBody>(request);
    const currentPassword = body.currentPassword || "";
    const newPassword = body.newPassword || "";

    if (!currentPassword) return validationError("Current password is required.");
    if (newPassword.length < 8) return validationError("New password must be at least 8 characters.");
    if (currentPassword === newPassword) return validationError("New password must be different from the current password.");

    await ensureDatabaseSchema();
    const sql = getSql();
    const rows = (await sql`select password_hash from auth_users where id = ${user.id} limit 1`) as Array<{ password_hash: string }>;
    const passwordHash = rows[0]?.password_hash;

    if (!passwordHash || !verifyPassword(currentPassword, passwordHash)) {
      return validationError("Current password is incorrect.", 401);
    }

    await sql`
      update auth_users
      set password_hash = ${hashPassword(newPassword)}, updated_at = now()
      where id = ${user.id}
    `;

    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError(error);
  }
}
