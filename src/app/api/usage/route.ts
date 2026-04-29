import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/server/auth";
import { serverError } from "@/lib/server/http";
import { getMonthlyUsage } from "@/lib/server/usage";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ usage: { aiJobAnalysesThisMonth: 0, pdfExportsThisMonth: 0 } });
    }

    const usage = await getMonthlyUsage(user.id);
    return NextResponse.json({ usage });
  } catch (error) {
    return serverError(error);
  }
}
