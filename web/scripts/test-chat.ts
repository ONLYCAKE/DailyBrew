import test from "node:test";
import assert from "node:assert/strict";
import { forwardChatToBrewBuddy } from "../src/lib/chat-client";

test("forwardChatToBrewBuddy rejects missing BREW_BUDDY_API_URL", async () => {
  await assert.rejects(
    () => forwardChatToBrewBuddy("Hello", ""),
    /BREW_BUDDY_API_URL is not configured/
  );
});

test("forwardChatToBrewBuddy returns valid upstream response", async () => {
  const mockFetch = (async () =>
    new Response(
      JSON.stringify({
        answer: "Keep refrigerated at 2–6°C.",
        input_tokens: 150,
        output_tokens: 12,
        latency_s: 0.9,
        retrieved_kb_ids: ["kb-001"],
        llm_skipped: false,
        skip_reason: null,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    )) as unknown as typeof fetch;

  const res = await forwardChatToBrewBuddy(
    "How to store?",
    "https://dailybrew-mbec.onrender.com/",
    mockFetch
  );
  assert.equal(res.answer, "Keep refrigerated at 2–6°C.");
  assert.equal(res.input_tokens, 150);
});

test("forwardChatToBrewBuddy handles upstream HTTP error", async () => {
  const mockFetch = (async () =>
    new Response("Internal Error", { status: 500 })) as unknown as typeof fetch;

  await assert.rejects(
    () => forwardChatToBrewBuddy("Hello", "https://dailybrew-mbec.onrender.com", mockFetch),
    /Upstream API error: 500/
  );
});

test("forwardChatToBrewBuddy handles network failure", async () => {
  const mockFetch = (async () => {
    throw new Error("ECONNREFUSED");
  }) as unknown as typeof fetch;

  await assert.rejects(
    () => forwardChatToBrewBuddy("Hello", "https://dailybrew-mbec.onrender.com", mockFetch),
    /ECONNREFUSED/
  );
});

test("forwardChatToBrewBuddy handles invalid upstream JSON", async () => {
  const mockFetch = (async () =>
    new Response("not-json", { status: 200 })) as unknown as typeof fetch;

  await assert.rejects(
    () => forwardChatToBrewBuddy("Hello", "https://dailybrew-mbec.onrender.com", mockFetch),
    /Invalid JSON/
  );
});

test("forwardChatToBrewBuddy handles request timeout", async () => {
  const mockFetch = ((_url: string, init?: RequestInit) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => {
        reject(new DOMException("Aborted", "AbortError"));
      });
    })) as unknown as typeof fetch;

  await assert.rejects(
    () => forwardChatToBrewBuddy("Hello", "https://dailybrew-mbec.onrender.com", mockFetch, 20),
    /Aborted/
  );
});
