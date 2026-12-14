import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import { SupportDashboard } from "@/components/support/SupportDashboard";
import { getOperationalFlags } from "@/lib/flags";
import { getOpenTicketsWithContext } from "@/lib/support/tickets";
import { resolveToday } from "@/lib/support/validation";

async function SupportData() {
  await connection();
  const today = resolveToday();
  const initialTickets = getOpenTicketsWithContext(today);
  const initialFlags = getOperationalFlags(today);

  return (
    <SupportDashboard
      initialTickets={initialTickets}
      initialFlags={initialFlags}
    />
  );
}

export default function SupportPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[#E6DCD0] bg-[#FAF6F0]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#3B2316] text-sm font-semibold text-[#FAF6F0]"
            >
              DB
            </Link>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-[#2C1A12]">
                Support Dashboard
              </h1>
              <p className="text-xs text-[#6E5343]">
                Manage orders and customer support requests.
              </p>
            </div>
          </div>
          <Badge
            variant="outline"
            className="border-[#C89B6E] bg-[#F3E9DC] text-[#6E472B]"
          >
            Internal Tool
          </Badge>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        <Suspense
          fallback={
            <div className="py-8 text-sm text-[#6E5343]">
              Loading support dashboard...
            </div>
          }
        >
          <SupportData />
        </Suspense>
      </main>
    </div>
  );
}
