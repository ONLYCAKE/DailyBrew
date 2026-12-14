import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ReplyEditor } from "@/components/support/ReplyEditor";
import { StatusBadge } from "@/components/support/StatusBadge";
import type { TicketWithContext } from "@/types/support";

export function TicketCard({ item }: { item: TicketWithContext }) {
  const { ticket, latestOrder, suggestedReply, isOverdue, hasMultipleOpenTickets } =
    item;

  return (
    <Card className="border-[#E6DCD0] bg-white/90">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base text-[#2C1A12]">
              {ticket.ticket_id}
            </CardTitle>
            <Badge variant="outline" className="border-[#C89B6E] text-[#6E472B]">
              {ticket.issue_type.replace("_", " ")}
            </Badge>
            {hasMultipleOpenTickets && (
              <Badge className="bg-amber-600 text-white">
                Multiple Open Tickets
              </Badge>
            )}
            {isOverdue && (
              <Badge className="bg-rose-600 text-white">
                Delayed (&gt;7d)
              </Badge>
            )}
          </div>
          <span className="text-xs text-[#6E5343]">
            {ticket.created_at.slice(0, 10)} · {ticket.customer_phone}
          </span>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-[#2C1A12]">{ticket.summary}</p>

        <div className="rounded-md border border-[#E6DCD0] bg-[#FAF6F0] p-3 text-xs text-[#5C4334]">
          {latestOrder ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                Latest Order: <strong>{latestOrder.order_id}</strong> (
                {latestOrder.customer_name}) · {latestOrder.items} · ₹
                {latestOrder.total}
              </span>
              <div className="flex items-center gap-2">
                <StatusBadge status={latestOrder.status} />
                {latestOrder.awb && (
                  <span className="font-mono">{latestOrder.awb}</span>
                )}
              </div>
            </div>
          ) : (
            <span>No matching order found for this customer.</span>
          )}
        </div>

        <Separator className="bg-[#E6DCD0]" />

        <ReplyEditor initialReply={suggestedReply} />
      </CardContent>
    </Card>
  );
}
