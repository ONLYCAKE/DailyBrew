"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ReplyEditor({ initialReply }: { initialReply: string }) {
  const [reply, setReply] = useState(initialReply);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(reply);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleReset() {
    setReply(initialReply);
    setCopied(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#6E5343]">
          Suggested Reply (editable)
        </span>
        {copied && (
          <span className="text-xs font-medium text-emerald-700">
            Copied to clipboard
          </span>
        )}
      </div>
      <Textarea
        value={reply}
        onChange={(e) => setReply(e.target.value)}
        rows={3}
        className="border-[#E6DCD0] bg-white text-sm text-[#2C1A12]"
      />
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          onClick={handleCopy}
          className="bg-[#3B2316] text-[#FAF6F0] hover:bg-[#2C1A12]"
        >
          Copy Reply
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={handleReset}
          className="border-[#C89B6E] text-[#3B2316] hover:bg-[#F3E9DC]"
        >
          Reset to Suggestion
        </Button>
      </div>
    </div>
  );
}
