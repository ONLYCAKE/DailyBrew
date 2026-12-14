import { NextRequest, NextResponse } from "next/server";
import { getOpenTicketsWithContext } from "@/lib/support/tickets";
import { resolveToday, ValidationError } from "@/lib/support/validation";

export async function GET(request: NextRequest) {
  try {
    const todayParam = request.nextUrl.searchParams.get("today");
    const today = resolveToday(todayParam);
    const tickets = getOpenTicketsWithContext(today);
    return NextResponse.json({
      success: true,
      today: today.toISOString().slice(0, 10),
      tickets,
    });
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to load open tickets." },
      { status: 500 }
    );
  }
}
