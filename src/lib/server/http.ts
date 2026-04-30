import { NextResponse } from "next/server";
import { AuthenticationRequiredError } from "./auth";
import { DatabaseNotConfiguredError } from "./db";

export function validationError(message: string, status = 400, code = "validation_error") {
  return NextResponse.json({ error: message, code }, { status });
}

export function unauthorizedError(message = "Authentication is required.") {
  return validationError(message, 401, "authentication_required");
}

export function forbiddenError(message = "You do not have permission to perform this action.") {
  return validationError(message, 403, "forbidden");
}

export function planLimitError(message = "Your current plan limit has been reached.") {
  return validationError(message, 402, "plan_limit_reached");
}

export function rateLimitError(resetAtOrMessage?: number | string) {
  const message = typeof resetAtOrMessage === "string" ? resetAtOrMessage : "Too many requests. Please try again later.";
  const body = {
    ok: false,
    error: message,
    code: "RATE_LIMITED",
    resetAt: typeof resetAtOrMessage === "number" ? resetAtOrMessage : undefined
  };

  return NextResponse.json(body, { status: 429 });
}

export async function readJsonBody<T>(request: Request): Promise<T> {
  const contentType = request.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new InvalidJsonError("Expected application/json request body.");
  }

  try {
    return await request.json() as T;
  } catch {
    throw new InvalidJsonError("Invalid JSON request body.");
  }
}

export function serverError(error: unknown) {
  if (error instanceof InvalidJsonError) {
    return validationError(error.message);
  }

  if (error instanceof AuthenticationRequiredError) {
    return unauthorizedError(error.message);
  }

  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json(
      { error: "Database is not configured. Add DATABASE_URL to .env.local.", code: "database_unconfigured" },
      { status: 503 }
    );
  }

  return NextResponse.json({ error: "Unexpected server error", code: "server_error" }, { status: 500 });
}

class InvalidJsonError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidJsonError";
  }
}
