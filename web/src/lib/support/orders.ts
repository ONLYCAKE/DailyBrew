import { getDb } from "@/lib/db";
import type { Order, OrderSearchResponse } from "@/types/support";

export function searchOrders(
  searchType: "phone" | "order_id" | "awb",
  normalizedValue: string
): OrderSearchResponse {
  const db = getDb();
  let phone: string | null = null;

  if (searchType === "phone") {
    phone = normalizedValue;
  } else if (searchType === "order_id") {
    const row = db
      .prepare("SELECT customer_phone FROM orders WHERE order_id = ? LIMIT 1")
      .get(normalizedValue) as { customer_phone: string } | undefined;
    phone = row?.customer_phone ?? null;
  } else {
    const row = db
      .prepare("SELECT customer_phone FROM orders WHERE awb = ? LIMIT 1")
      .get(normalizedValue) as { customer_phone: string } | undefined;
    phone = row?.customer_phone ?? null;
  }

  if (!phone) {
    return {
      success: true,
      searchType,
      customer: null,
      orders: [],
    };
  }

  const orders = db
    .prepare(
      `SELECT order_id, customer_phone, customer_name, created_at, status, courier, awb, pincode, items, total
       FROM orders
       WHERE customer_phone = ?
       ORDER BY created_at DESC`
    )
    .all(phone) as Order[];

  if (orders.length === 0) {
    return {
      success: true,
      searchType,
      customer: null,
      orders: [],
    };
  }

  return {
    success: true,
    searchType,
    customer: {
      phone: orders[0].customer_phone,
      name: orders[0].customer_name,
    },
    orders,
  };
}
