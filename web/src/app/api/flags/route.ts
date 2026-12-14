import { NextRequest, NextResponse } from "next/server";
import { getOperationalFlags } from "@/lib/flags";
import { resolveToday, ValidationError } from "@/lib/support/validation";

export async function GET(request: NextRequest) {
  try {
    const todayParam = request.nextUrl.searchParams.get("today");
    const today = resolveToday(todayParam);
    const flags = getOperationalFlags(today);
    return NextResponse.json({
      success: true,
      ...flags,
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to compute operational flags." },
      { status: 500 }
    );
  }
}
