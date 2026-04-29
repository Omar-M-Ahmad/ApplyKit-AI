import { NextResponse } from "next/server";
import { clearSessionCookie, destroyCurrentSession } from "@/lib/server/auth";
import { serverError } from "@/lib/server/http";

export async function POST() {
  try {
    await destroyCurrentSession();
    const response = NextResponse.json({ ok: true });
    clearSessionCookie(response);
    return response;
  } catch (error) {
    return serverError(error);
  }
}
