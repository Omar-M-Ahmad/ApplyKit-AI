import { NextResponse } from "next/server";
import { DatabaseNotConfiguredError } from "./db";

export function validationError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function serverError(error: unknown) {
  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json(
      { error: "Database is not configured. Add DATABASE_URL to .env.local.", code: "database_unconfigured" },
      { status: 503 }
    );
  }

  return NextResponse.json({ error: "Unexpected server error" }, { status: 500 });
}
