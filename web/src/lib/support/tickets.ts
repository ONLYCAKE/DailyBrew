import { getDb } from "@/lib/db";
import { isOrderOverdue } from "@/lib/flags";
import { generateSuggestedReply } from "@/lib/replies";
import type { Order, Ticket, TicketWithContext } from "@/types/support";

export function getOpenTicketsWithContext(today: Date): TicketWithContext[] {
  const db = getDb();

  const openTickets = db
    .prepare(
      `SELECT ticket_id, customer_phone, order_id, issue_type, status, created_at, summary
       FROM tickets
       WHERE status = 'open'
       ORDER BY created_at DESC`
    )
    .all() as Ticket[];

  if (openTickets.length === 0) {
    return [];
  }

  const countRows = db
    .prepare(
      `SELECT customer_phone, COUNT(*) AS cnt
       FROM tickets
       WHERE status = 'open'
       GROUP BY customer_phone`
    )
    .all() as { customer_phone: string; cnt: number }[];
  const openCountMap = new Map(countRows.map((r) => [r.customer_phone, r.cnt]));

  const latestOrderStmt = db.prepare(
    `SELECT order_id, customer_phone, customer_name, created_at, status, courier, awb, pincode, items, total
     FROM orders
     WHERE customer_phone = ?
     ORDER BY created_at DESC
     LIMIT 1`
  );

  const latestOrderByPhone = new Map<string, Order | null>();
  for (const t of openTickets) {
    if (!latestOrderByPhone.has(t.customer_phone)) {
      const ord = latestOrderStmt.get(t.customer_phone) as Order | undefined;
      latestOrderByPhone.set(t.customer_phone, ord ?? null);
    }
  }

  return openTickets.map((ticket) => {
    const latestOrder = latestOrderByPhone.get(ticket.customer_phone) ?? null;
    const isOverdue = latestOrder
      ? isOrderOverdue(latestOrder.created_at, latestOrder.status, today)
      : false;
    const suggestedReply = generateSuggestedReply(ticket, latestOrder, isOverdue);
    const hasMultipleOpenTickets = (openCountMap.get(ticket.customer_phone) ?? 0) > 1;

    return {
      ticket,
      latestOrder,
      suggestedReply,
      isOverdue,
      hasMultipleOpenTickets,
    };
  });
}
