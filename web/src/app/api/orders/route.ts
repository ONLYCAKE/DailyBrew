import { NextRequest, NextResponse } from "next/server";
import { searchOrders } from "@/lib/support/orders";
import { detectSearchQuery, ValidationError } from "@/lib/support/validation";

export async function GET(request: NextRequest) {
  try {
    const q = request.nextUrl.searchParams.get("q") ?? "";
    const { searchType, normalizedValue } = detectSearchQuery(q);
    const result = searchOrders(searchType, normalizedValue);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ValidationError) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Failed to search orders." },
      { status: 500 }
    );
  }
}
