"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Coffee, MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const INITIAL_GREETING: ChatMsg = {
  id: "greeting",
  role: "assistant",
  text: "Hi! I'm Brew Buddy, your Daily Brew assistant. Ask me about our coffee, brewing, storage, caffeine, or orders.",
};

const SUGGESTED_QUESTIONS = [
  "How do I make cold brew at home?",
  "How long does cold brew last after opening?",
  "How much caffeine is in your cold brew?",
  "Where is my order?",
];

export function BrewBuddyWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([INITIAL_GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    const userMsg: ChatMsg = {
      id: `u-${nextIdRef.current++}`,
      role: "user",
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok || !data.answer) {
        setError(data.error || "Unable to get a response right now.");
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${nextIdRef.current++}`,
            role: "assistant",
            text: data.answer as string,
          },
        ]);
      }
    } catch {
      setError("Network error while contacting Brew Buddy.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function handleClear() {
    setMessages([INITIAL_GREETING]);
    setError(null);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3">
      {open && (
        <div
          role="dialog"
          aria-label="Brew Buddy Chat"
          className="flex h-[480px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-xl border border-[#E6DCD0] bg-[#FAF6F0] shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-[#E6DCD0] bg-[#3B2316] px-4 py-3 text-[#FAF6F0]">
            <div className="flex items-center gap-2">
              <Coffee className="h-4 w-4 text-[#C89B6E]" />
              <div>
                <p className="text-sm font-semibold leading-none">Brew Buddy</p>
                <p className="mt-0.5 text-[11px] text-[#E5D3BC]">
                  AI Assistant (Demo)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleClear}
                aria-label="Clear conversation"
                className="h-7 w-7 text-[#E5D3BC] hover:bg-[#2C1A12] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="h-7 w-7 text-[#E5D3BC] hover:bg-[#2C1A12] hover:text-white"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#3B2316] text-[#FAF6F0]"
                      : "border border-[#E6DCD0] bg-white text-[#2C1A12]"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="rounded-full border border-[#C89B6E] bg-[#F3E9DC] px-2.5 py-1 text-left text-xs text-[#3B2316] transition-colors hover:bg-[#E5D3BC]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-lg border border-[#E6DCD0] bg-white px-3 py-2 text-xs text-[#6E5343]">
                  Brew Buddy is typing...
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {error}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E6DCD0] bg-white p-3"
          >
            <Input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about coffee, storage, orders..."
              disabled={loading}
              className="border-[#E6DCD0] bg-[#FAF6F0] text-sm text-[#2C1A12]"
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="shrink-0 bg-[#3B2316] text-[#FAF6F0] hover:bg-[#2C1A12]"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}

      <Button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close Brew Buddy" : "Ask Brew Buddy"}
        className="flex items-center gap-2 rounded-full bg-[#3B2316] px-4 py-5 text-sm font-medium text-[#FAF6F0] shadow-lg hover:bg-[#2C1A12]"
      >
        <MessageCircle className="h-4 w-4 text-[#C89B6E]" />
        <span>Ask Brew Buddy</span>
      </Button>
    </div>
  );
}
