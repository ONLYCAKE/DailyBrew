import { getDb } from "@/lib/db";
import type { DelayedShipmentFlag, FlagsData, MultipleTicketsFlag, Order } from "@/types/support";

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export function isOrderOverdue(createdAt: string, status: string, today: Date): boolean {
  if (status !== "shipped") return false;
  const createdMs = new Date(createdAt.endsWith("Z") ? createdAt : `${createdAt}Z`).getTime();
  if (Number.isNaN(createdMs)) return false;
  return today.getTime() - createdMs > SEVEN_DAYS_MS;
}

export function getOperationalFlags(today: Date): FlagsData {
  const db = getDb();

  const shippedOrders = db
    .prepare(
      `SELECT order_id, customer_name, customer_phone, created_at, status, courier, awb
       FROM orders
       WHERE status = 'shipped'
       ORDER BY created_at ASC`
    )
    .all() as Pick<
      Order,
      "order_id" | "customer_name" | "customer_phone" | "created_at" | "status" | "courier" | "awb"
    >[];

  const delayedShipments: DelayedShipmentFlag[] = [];
  for (const o of shippedOrders) {
    if (isOrderOverdue(o.created_at, o.status, today)) {
      const createdMs = new Date(o.created_at.endsWith("Z") ? o.created_at : `${o.created_at}Z`).getTime();
      const days = Math.floor((today.getTime() - createdMs) / (24 * 60 * 60 * 1000));
      delayedShipments.push({
        order_id: o.order_id,
        customer_name: o.customer_name,
        customer_phone: o.customer_phone,
        created_at: o.created_at,
        courier: o.courier,
        awb: o.awb,
        days_since_order: days,
      });
    }
  }

  const multiTicketRows = db
    .prepare(
      `SELECT
         t.customer_phone,
         COUNT(*) AS open_ticket_count,
         GROUP_CONCAT(t.ticket_id) AS ticket_ids,
         (SELECT o.customer_name FROM orders o WHERE o.customer_phone = t.customer_phone LIMIT 1) AS customer_name
       FROM tickets t
       WHERE t.status = 'open'
       GROUP BY t.customer_phone
       HAVING COUNT(*) > 1
       ORDER BY open_ticket_count DESC`
    )
    .all() as {
      customer_phone: string;
      open_ticket_count: number;
      ticket_ids: string;
      customer_name: string | null;
    }[];

  const multipleOpenTickets: MultipleTicketsFlag[] = multiTicketRows.map((row) => ({
    customer_phone: row.customer_phone,
    customer_name: row.customer_name,
    open_ticket_count: row.open_ticket_count,
    ticket_ids: row.ticket_ids ? row.ticket_ids.split(",") : [],
  }));

  return {
    today: today.toISOString().slice(0, 10),
    delayedShipments,
    multipleOpenTickets,
  };
}
