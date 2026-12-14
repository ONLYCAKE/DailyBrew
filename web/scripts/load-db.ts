import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { parse } from "csv-parse/sync";

function main() {
  const dataDir = path.resolve(process.cwd(), "data");
  const dbPath = path.join(dataDir, "daily-brew.sqlite");
  const ordersCsv = fs.readFileSync(path.join(dataDir, "orders.csv"), "utf-8");
  const ticketsCsv = fs.readFileSync(path.join(dataDir, "tickets.csv"), "utf-8");

  const orders = parse(ordersCsv, { columns: true, skip_empty_lines: true }) as Record<string, string>[];
  const tickets = parse(ticketsCsv, { columns: true, skip_empty_lines: true }) as Record<string, string>[];

  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }

  const db = new Database(dbPath);

  db.exec(`
    CREATE TABLE orders (
      order_id TEXT PRIMARY KEY,
      customer_phone TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      created_at TEXT NOT NULL,
      status TEXT NOT NULL,
      courier TEXT,
      awb TEXT,
      pincode TEXT NOT NULL,
      items TEXT NOT NULL,
      total INTEGER NOT NULL
    );

    CREATE TABLE tickets (
      ticket_id TEXT PRIMARY KEY,
      customer_phone TEXT NOT NULL,
      order_id TEXT NOT NULL,
      issue_type TEXT NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      summary TEXT NOT NULL
    );

    CREATE INDEX idx_orders_phone ON orders(customer_phone);
    CREATE INDEX idx_orders_awb ON orders(awb);
    CREATE INDEX idx_orders_created_at ON orders(created_at);
    CREATE INDEX idx_tickets_phone ON tickets(customer_phone);
    CREATE INDEX idx_tickets_order_id ON tickets(order_id);
    CREATE INDEX idx_tickets_status ON tickets(status);
  `);

  const insertOrder = db.prepare(`
    INSERT INTO orders (order_id, customer_phone, customer_name, created_at, status, courier, awb, pincode, items, total)
    VALUES (@order_id, @customer_phone, @customer_name, @created_at, @status, @courier, @awb, @pincode, @items, @total)
  `);

  const insertTicket = db.prepare(`
    INSERT INTO tickets (ticket_id, customer_phone, order_id, issue_type, status, created_at, summary)
    VALUES (@ticket_id, @customer_phone, @order_id, @issue_type, @status, @created_at, @summary)
  `);

  const loadAll = db.transaction(() => {
    for (const o of orders) {
      insertOrder.run({ ...o, total: Number(o.total) });
    }
    for (const t of tickets) {
      insertTicket.run(t);
    }
  });
  loadAll();

  const orderCount = (db.prepare("SELECT COUNT(*) AS c FROM orders").get() as { c: number }).c;
  const ticketCount = (db.prepare("SELECT COUNT(*) AS c FROM tickets").get() as { c: number }).c;
  console.log(`Loaded ${orderCount} orders and ${ticketCount} tickets into daily-brew.sqlite.`);

  const plans = [
    ["By phone", "EXPLAIN QUERY PLAN SELECT * FROM orders WHERE customer_phone = ? ORDER BY created_at DESC", "9876500011"],
    ["By order_id", "EXPLAIN QUERY PLAN SELECT * FROM orders WHERE order_id = ?", "DB10231"],
    ["By AWB", "EXPLAIN QUERY PLAN SELECT * FROM orders WHERE awb = ?", "DL883201"],
    ["Tickets by phone", "EXPLAIN QUERY PLAN SELECT * FROM tickets WHERE customer_phone = ?", "9876500011"],
  ];

  for (const [label, sql, param] of plans) {
    const rows = db.prepare(sql).all(param) as { detail: string }[];
    console.log(`${label}:`, rows.map((r) => r.detail).join(" | "));
  }

  db.close();
}

main();
