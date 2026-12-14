import test from "node:test";
import assert from "node:assert/strict";
import { normalizePhone } from "../src/lib/phone";
import { detectSearchQuery, resolveToday, ValidationError } from "../src/lib/support/validation";
import { generateSuggestedReply } from "../src/lib/replies";
import { isOrderOverdue, getOperationalFlags } from "../src/lib/flags";
import { searchOrders } from "../src/lib/support/orders";
import type { Order, Ticket } from "../src/types/support";

test("normalizePhone handles +91, spaces, dashes, and rejects invalid", () => {
  assert.equal(normalizePhone("9876500011"), "9876500011");
  assert.equal(normalizePhone("+91 9876500011"), "9876500011");
  assert.equal(normalizePhone("91-9876500011"), "9876500011");
  assert.equal(normalizePhone("12345"), null);
});

test("detectSearchQuery distinguishes phone, order_id, awb, and invalid", () => {
  assert.deepEqual(detectSearchQuery("+91 9876500011"), {
    searchType: "phone",
    normalizedValue: "9876500011",
  });
  assert.deepEqual(detectSearchQuery("db10231"), {
    searchType: "order_id",
    normalizedValue: "DB10231",
  });
  assert.deepEqual(detectSearchQuery("DL883201"), {
    searchType: "awb",
    normalizedValue: "DL883201",
  });
  assert.throws(() => detectSearchQuery(""), ValidationError);
});

test("searchOrders returns customer history newest first for phone, order_id, awb", () => {
  const byPhone = searchOrders("phone", "9876500011");
  assert.equal(byPhone.customer?.name, "Asha R");
  assert.ok(byPhone.orders.length >= 2);
  assert.ok(byPhone.orders[0].created_at >= byPhone.orders[1].created_at);

  const byOrder = searchOrders("order_id", "DB10231");
  assert.equal(byOrder.customer?.phone, "9876500011");

  const byAwb = searchOrders("awb", "DL883201");
  assert.equal(byAwb.customer?.phone, "9876500011");

  const unknown = searchOrders("order_id", "DB999999");
  assert.equal(unknown.customer, null);
  assert.equal(unknown.orders.length, 0);
});

test("generateSuggestedReply covers all statuses and missing order", () => {
  const ticket: Ticket = {
    ticket_id: "TK1",
    customer_phone: "9876500011",
    order_id: "DB10231",
    issue_type: "delivery_delay",
    status: "open",
    created_at: "2026-11-28T11:00:00",
    summary: "Where is my order?",
  };
  const baseOrder: Order = {
    order_id: "DB10231",
    customer_phone: "9876500011",
    customer_name: "Asha R",
    created_at: "2026-11-20T10:12:00",
    status: "packed",
    courier: null,
    awb: null,
    pincode: "560034",
    items: "Cold Brew 6-pack x1",
    total: 540,
  };

  assert.match(generateSuggestedReply(ticket, baseOrder, false), /1–2 business days/);
  assert.match(
    generateSuggestedReply(ticket, { ...baseOrder, status: "shipped", courier: "Delhivery", awb: "DL883201" }, false),
    /3–7 business days/
  );
  assert.match(
    generateSuggestedReply(ticket, { ...baseOrder, status: "shipped", courier: "Delhivery", awb: "DL883201" }, true),
    /apologize for the delay/
  );
  assert.match(generateSuggestedReply(ticket, { ...baseOrder, status: "delivered" }, false), /neighbours/);
  assert.match(generateSuggestedReply(ticket, { ...baseOrder, status: "returned" }, false), /returned/);
  assert.match(generateSuggestedReply(ticket, null, false), /share your order number/);
});

test("isOrderOverdue enforces strictly > 7 days and shipped status", () => {
  const today = resolveToday("2026-11-27");
  assert.equal(isOrderOverdue("2026-11-19T10:00:00", "shipped", today), true);
  assert.equal(isOrderOverdue("2026-11-20T00:00:00", "shipped", today), false);
  assert.equal(isOrderOverdue("2026-11-10T10:00:00", "delivered", today), false);
});

test("getOperationalFlags flags delayed shipments and multiple open tickets", () => {
  const flags = getOperationalFlags(resolveToday("2026-12-14"));
  assert.ok(flags.delayedShipments.some((d) => d.order_id === "DB10231"));
  assert.ok(flags.multipleOpenTickets.some((m) => m.customer_phone === "9876500011" && m.open_ticket_count >= 2));
});

test("resolveToday validates dates and respects query param", () => {
  assert.equal(resolveToday("2026-12-14").toISOString().slice(0, 10), "2026-12-14");
  assert.throws(() => resolveToday("2026-02-30"), ValidationError);
  assert.throws(() => resolveToday("not-a-date"), ValidationError);
});
