"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { FlagsPanel } from "@/components/support/FlagsPanel";
import { OrderTable } from "@/components/support/OrderTable";
import { SearchBar } from "@/components/support/SearchBar";
import { TicketCard } from "@/components/support/TicketCard";
import type {
  FlagsData,
  OrderSearchResponse,
  TicketWithContext,
} from "@/types/support";

interface SupportDashboardProps {
  initialTickets: TicketWithContext[];
  initialFlags: FlagsData;
}

export function SupportDashboard({
  initialTickets,
  initialFlags,
}: SupportDashboardProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<OrderSearchResponse | null>(
    null
  );

  async function handleSearch() {
    if (!query.trim()) {
      setSearchError("Please enter a phone number, order ID, or AWB.");
      setSearchResult(null);
      return;
    }

    setLoading(true);
    setSearchError(null);
    try {
      const res = await fetch(
        `/api/orders?q=${encodeURIComponent(query.trim())}`
      );
      const data = (await res.json()) as OrderSearchResponse;
      if (!res.ok || !data.success) {
        setSearchError(data.error || "Search failed.");
        setSearchResult(null);
      } else {
        setSearchResult(data);
      }
    } catch {
      setSearchError("Network error while searching orders.");
      setSearchResult(null);
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setQuery("");
    setSearchError(null);
    setSearchResult(null);
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="border-[#E6DCD0] bg-white/90">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[#6E5343]">
              Open Tickets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-[#2C1A12]">
              {initialTickets.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border-[#E6DCD0] bg-white/90">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[#6E5343]">
              Delayed Shipments (&gt;7d)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-rose-700">
              {initialFlags.delayedShipments.length}
            </p>
          </CardContent>
        </Card>
        <Card className="border-[#E6DCD0] bg-white/90">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-[#6E5343]">
              Repeat Open Ticket Customers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-amber-700">
              {initialFlags.multipleOpenTickets.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-[#2C1A12]">Order Lookup</h2>
        <SearchBar
          query={query}
          loading={loading}
          onQueryChange={setQuery}
          onSearch={handleSearch}
          onClear={handleClear}
        />

        {loading && (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-10 w-full bg-[#E6DCD0]" />
            <Skeleton className="h-24 w-full bg-[#E6DCD0]" />
          </div>
        )}

        {searchError && (
          <div className="rounded-md border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {searchError}
          </div>
        )}

        {!loading && searchResult && (
          <div className="flex flex-col gap-3">
            {searchResult.customer ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#5C4334]">
                  <span>
                    Customer: <strong>{searchResult.customer.name}</strong> (
                    {searchResult.customer.phone})
                  </span>
                  <span>
                    {searchResult.orders.length} order(s) found (newest first)
                  </span>
                </div>
                <OrderTable orders={searchResult.orders} />
              </>
            ) : (
              <div className="rounded-md border border-[#E6DCD0] bg-white px-4 py-6 text-center text-sm text-[#6E5343]">
                No matching customer or orders found.
              </div>
            )}
          </div>
        )}
      </section>

      <Separator className="bg-[#E6DCD0]" />

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-[#2C1A12]">
            Operational Flags
          </h2>
          <span className="text-xs text-[#6E5343]">
            Reference date (TODAY): {initialFlags.today}
          </span>
        </div>
        <FlagsPanel flags={initialFlags} />
      </section>

      <Separator className="bg-[#E6DCD0]" />

      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold text-[#2C1A12]">
          Open Support Tickets ({initialTickets.length})
        </h2>
        {initialTickets.length === 0 ? (
          <div className="rounded-md border border-[#E6DCD0] bg-white px-4 py-6 text-center text-sm text-[#6E5343]">
            No open tickets.
          </div>
        ) : (
          <div className="grid gap-4">
            {initialTickets.map((item) => (
              <TicketCard key={item.ticket.ticket_id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
