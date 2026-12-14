export interface BrewBuddyChatResult {
  question?: string;
  answer: string;
  input_tokens?: number;
  output_tokens?: number;
  latency_s?: number;
  retrieved_kb_ids?: string[];
  llm_skipped?: boolean;
  skip_reason?: string | null;
}

export async function forwardChatToBrewBuddy(
  message: string,
  baseUrl: string | undefined = process.env.BREW_BUDDY_API_URL,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 30000
): Promise<BrewBuddyChatResult> {
  const trimmedUrl = baseUrl?.trim().replace(/\/+$/, "");
  if (!trimmedUrl) {
    throw new Error("BREW_BUDDY_API_URL is not configured.");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(`${trimmedUrl}/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message }),
      signal: controller.signal,
    });

    if (!res.ok) {
      throw new Error(`Upstream API error: ${res.status}`);
    }

    let data: unknown;
    try {
      data = await res.json();
    } catch {
      throw new Error("Invalid JSON from Brew Buddy API.");
    }

    if (
      !data ||
      typeof data !== "object" ||
      typeof (data as { answer?: unknown }).answer !== "string"
    ) {
      throw new Error("Malformed response from Brew Buddy API.");
    }

    return data as BrewBuddyChatResult;
  } finally {
    clearTimeout(timer);
  }
}
