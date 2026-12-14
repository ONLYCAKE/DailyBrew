import { NextRequest, NextResponse } from "next/server";
import { forwardChatToBrewBuddy } from "@/lib/chat-client";

const MAX_MESSAGE_LENGTH = 1000;

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body." },
        { status: 400 }
      );
    }

    const message =
      body && typeof body === "object" && "message" in body
        ? (body as { message?: unknown }).message
        : undefined;

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Message is required and cannot be empty." },
        { status: 400 }
      );
    }

    if (message.trim().length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` },
        { status: 400 }
      );
    }

    const result = await forwardChatToBrewBuddy(message.trim());
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Brew Buddy is temporarily unavailable. Please try again." },
      { status: 500 }
    );
  }
}
