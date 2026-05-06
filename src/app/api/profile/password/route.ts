import { NextResponse } from "next/server";
import { requireCurrentUser } from "@/lib/server/auth";
import { getSql } from "@/lib/server/db";
import { readJsonBody, serverError, validationError } from "@/lib/server/http";
import { hashPassword, verifyPassword } from "@/lib/server/password";
import { ensureDatabaseSchema } from "@/lib/server/schema";

interface PasswordUpdateBody {
  currentPassword?: string;
  newPassword?: string;
}

/**
 * Password update endpoint.
 *
 * Purpose:
 * - Allows an authenticated user to change their password after verifying the current password.
 * - Keeps password updates separate from profile preference updates.
 */
export async function PATCH(request: Request) {
  try {
    const user = await requireCurrentUser();
    const body = await readJsonBody<PasswordUpdateBody>(request);
    const currentPassword = body.currentPassword || "";
    const newPassword = body.newPassword || "";

    if (newPassword.length < 8) {
      return validationError("Password must be at least 8 characters.");
    }

    await ensureDatabaseSchema();
    const sql = getSql();
    const rows = (await sql`
      select password_hash
      from auth_users
      where id = ${user.id}
      limit 1
    `) as { password_hash: string | null }[];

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
