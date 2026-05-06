import { NextResponse } from "next/server";
import { getOptionalCurrentUser, publicUser } from "@/lib/server/auth";
import { isDatabaseConfigured } from "@/lib/server/db";

export async function GET() {
  try {
    if (!isDatabaseConfigured()) {
      return NextResponse.json({ user: null, authenticated: false, databaseConfigured: false });
    }

    const user = await getOptionalCurrentUser();
    return NextResponse.json({ user: user ? publicUser(user) : null, authenticated: Boolean(user), databaseConfigured: true });
  } catch {
    return NextResponse.json({ user: null, authenticated: false, databaseConfigured: true });
  }
}
