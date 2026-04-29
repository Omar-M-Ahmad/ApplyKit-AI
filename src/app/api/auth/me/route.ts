import { NextResponse } from "next/server";
import { getCurrentUser, publicUser } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { serverError } from "@/lib/server/http";

export async function GET() {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ user: null, authenticated: false, databaseConfigured: false });
    }

    const user = await getCurrentUser();
    return NextResponse.json({ user: user ? publicUser(user) : null, authenticated: Boolean(user), databaseConfigured: true });
  } catch (error) {
    return serverError(error);
  }
}
