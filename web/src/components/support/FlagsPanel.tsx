"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FlagsData } from "@/types/support";

const INITIAL_COUNT = 5;
const PAGE_SIZE = 10;

export function FlagsPanel({ flags }: { flags: FlagsData }) {
  const [showAll, setShowAll] = useState(false);
  const [page, setPage] = useState(1);

  const totalDelayed = flags.delayedShipments.length;
  const totalPages = Math.max(1, Math.ceil(totalDelayed / PAGE_SIZE));

  const visibleDelayed = showAll
    ? flags.delayedShipments.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : flags.delayedShipments.slice(0, INITIAL_COUNT);

  function handleToggleView() {
    setShowAll((prev) => !prev);
    setPage(1);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-[#E6DCD0] bg-white/90">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base text-[#2C1A12]">
              Delayed Shipments (&gt;7 days)
            </CardTitle>
            <div className="flex items-center gap-2">
              {totalDelayed > INITIAL_COUNT && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleToggleView}
                  className="h-7 px-2 text-xs text-[#6E472B] hover:bg-[#F3E9DC]"
                >
                  {showAll ? "Show Top 5" : "View All"}
                </Button>
              )}
              <Badge className="bg-rose-600 text-white">{totalDelayed}</Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {totalDelayed === 0 ? (
            <p className="text-sm text-[#6E5343]">
              No delayed shipments as of {flags.today}.
            </p>
          ) : (
            <>
              <ul className="divide-y divide-[#E6DCD0] text-sm">
                {visibleDelayed.map((item) => (
                  <li
                    key={item.order_id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                  >
                    <div>
                      <span className="font-medium text-[#2C1A12]">
                        {item.order_id}
                      </span>{" "}
                      · {item.customer_name} ({item.customer_phone})
                      <div className="text-xs text-[#6E5343]">
                        {item.courier || "Courier N/A"} · AWB:{" "}
                        {item.awb || "N/A"}
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-rose-300 text-rose-800"
                    >
                      {item.days_since_order}d old
                    </Badge>
                  </li>
                ))}
              </ul>

              {showAll && totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-[#E6DCD0] pt-3 text-xs text-[#6E5343]">
                  <span>
                    Page {page} of {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => p - 1)}
                      className="h-7 border-[#C89B6E] px-2.5 text-xs text-[#3B2316]"
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => p + 1)}
                      className="h-7 border-[#C89B6E] px-2.5 text-xs text-[#3B2316]"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border-[#E6DCD0] bg-white/90">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base text-[#2C1A12]">
              Customers with Multiple Open Tickets
            </CardTitle>
            <Badge className="bg-amber-600 text-white">
              {flags.multipleOpenTickets.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {flags.multipleOpenTickets.length === 0 ? (
            <p className="text-sm text-[#6E5343]">
              No customers have multiple open tickets.
            </p>
          ) : (
            <ul className="divide-y divide-[#E6DCD0] text-sm">
              {flags.multipleOpenTickets.map((item) => (
                <li
                  key={item.customer_phone}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <span className="font-medium text-[#2C1A12]">
                      {item.customer_name || item.customer_phone}
                    </span>{" "}
                    ({item.customer_phone})
                    <div className="text-xs text-[#6E5343]">
                      Tickets: {item.ticket_ids.join(", ")}
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="border-amber-300 text-amber-900"
                  >
                    {item.open_ticket_count} open
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
