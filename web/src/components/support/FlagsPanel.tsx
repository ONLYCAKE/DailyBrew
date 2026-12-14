import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FlagsData } from "@/types/support";

export function FlagsPanel({ flags }: { flags: FlagsData }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="border-[#E6DCD0] bg-white/90">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base text-[#2C1A12]">
              Delayed Shipments (&gt;7 days)
            </CardTitle>
            <Badge className="bg-rose-600 text-white">
              {flags.delayedShipments.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {flags.delayedShipments.length === 0 ? (
            <p className="text-sm text-[#6E5343]">
              No delayed shipments as of {flags.today}.
            </p>
          ) : (
            <ul className="divide-y divide-[#E6DCD0] text-sm">
              {flags.delayedShipments.map((item) => (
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
                      {item.courier || "Courier N/A"} · AWB: {item.awb || "N/A"}
                    </div>
                  </div>
                  <Badge variant="outline" className="border-rose-300 text-rose-800">
                    {item.days_since_order}d old
                  </Badge>
                </li>
              ))}
            </ul>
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
                  <Badge variant="outline" className="border-amber-300 text-amber-900">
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
