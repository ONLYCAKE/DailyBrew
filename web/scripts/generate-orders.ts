import fs from "node:fs";
import path from "node:path";

// Deterministic PRNG (Mulberry32)
function createRng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = createRng(202611);
const pick = <T>(arr: T[]): T => arr[Math.floor(rng() * arr.length)];
const randInt = (min: number, max: number) =>
  Math.floor(rng() * (max - min + 1)) + min;

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan",
  "Krishna", "Ishaan", "Ananya", "Diya", "Pari", "Saanvi", "Aadhya", "Kiara",
  "Myra", "Riya", "Kavya", "Neha", "Priya", "Sneha", "Pooja", "Vikram",
  "Rohan", "Karan", "Nikhil", "Siddharth", "Rahul", "Amit",
];
const LAST_INITIALS = ["S", "K", "R", "M", "P", "V", "N", "T", "G", "B"];
const PINCODES = [
  "560034", "560001", "400050", "400001", "110017", "110001",
  "500081", "600001", "411001", "700001", "380009", "302001",
];

const PRODUCTS = [
  { name: "Cold Brew 6-pack", price: 540 },
  { name: "Hazelnut Cold Brew 6-pack", price: 590 },
  { name: "Beans 250g", price: 399 },
  { name: "Instant Coffee", price: 249 },
];

const COURIERS = [
  { name: "Delhivery", prefix: "DL" },
  { name: "BlueDart", prefix: "BD" },
  { name: "DTDC", prefix: "DT" },
  { name: "Ecom Express", prefix: "EE" },
];

const SAMPLE_ORDERS = [
  'DB10231,9876500011,Asha R,2026-11-20T10:12:00,shipped,Delhivery,DL883201,560034,"Cold Brew 6-pack x1",540',
  'DB10232,9876500022,Rohit K,2026-11-21T14:40:00,delivered,BlueDart,BD772110,400050,"Beans 250g x2",798',
  'DB10233,9876500011,Asha R,2026-11-25T09:05:00,packed,,,560034,"Instant Coffee x3",747',
  'DB10234,9876500033,Meera S,2026-11-18T18:22:00,returned,Delhivery,DL883355,110017,"Cold Brew 6-pack x1",540',
];

function csvEscape(val: string): string {
  if (val.includes(",") || val.includes('"')) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

function main() {
  const dataDir = path.resolve(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });

  // Build a pool of ~350 repeat customers
  const customers = Array.from({ length: 350 }, (_, i) => ({
    phone: `98${String(10000000 + i * 2317).slice(0, 8)}`,
    name: `${pick(FIRST_NAMES)} ${pick(LAST_INITIALS)}`,
    pincode: pick(PINCODES),
  }));

  const orderLines = [
    "order_id,customer_phone,customer_name,created_at,status,courier,awb,pincode,items,total",
    ...SAMPLE_ORDERS,
  ];

  const generatedOrders: { orderId: string; phone: string; createdAt: string }[] = [
    { orderId: "DB10231", phone: "9876500011", createdAt: "2026-11-20T10:12:00" },
    { orderId: "DB10232", phone: "9876500022", createdAt: "2026-11-21T14:40:00" },
    { orderId: "DB10233", phone: "9876500011", createdAt: "2026-11-25T09:05:00" },
    { orderId: "DB10234", phone: "9876500033", createdAt: "2026-11-18T18:22:00" },
  ];

  // Generate 996 more orders -> 1,000 total
  for (let i = 0; i < 996; i++) {
    const orderId = `DB${10235 + i}`;
    const cust = pick(customers);
    const day = randInt(1, 28);
    const hour = String(randInt(8, 22)).padStart(2, "0");
    const min = String(randInt(0, 59)).padStart(2, "0");
    const createdAt = `2026-11-${String(day).padStart(2, "0")}T${hour}:${min}:00`;

    const r = rng();
    const status =
      r < 0.62 ? "delivered" : r < 0.80 ? "shipped" : r < 0.93 ? "packed" : "returned";

    let courier = "";
    let awb = "";
    if (status !== "packed") {
      const c = pick(COURIERS);
      courier = c.name;
      awb = `${c.prefix}${randInt(100000, 999999)}`;
    }

    const prod = pick(PRODUCTS);
    const qty = randInt(1, 3);
    const items = `${prod.name} x${qty}`;
    const total = prod.price * qty;

    orderLines.push(
      [
        orderId,
        cust.phone,
        csvEscape(cust.name),
        createdAt,
        status,
        courier,
        awb,
        cust.pincode,
        csvEscape(items),
        String(total),
      ].join(",")
    );

    generatedOrders.push({ orderId, phone: cust.phone, createdAt });
  }

  fs.writeFileSync(path.join(dataDir, "orders.csv"), orderLines.join("\n") + "\n", "utf-8");

  // Generate ~60 tickets (including 2 open tickets for 9876500011)
  const issueTypes = ["delivery_delay", "damaged_item", "address_change", "refund_query", "general"];
  const ticketLines = [
    "ticket_id,customer_phone,order_id,issue_type,status,created_at,summary",
    'TK1001,9876500011,DB10231,delivery_delay,open,2026-11-28T11:00:00,"Order shipped 8 days ago, still in transit"',
    'TK1002,9876500011,DB10233,address_change,open,2026-11-28T15:30:00,"Requested pin code correction before dispatch"',
  ];

  for (let i = 0; i < 58; i++) {
    const ord = generatedOrders[(i * 13 + 5) % generatedOrders.length];
    const ticketId = `TK${1003 + i}`;
    const issue = pick(issueTypes);
    const status = rng() < 0.4 ? "open" : "resolved";
    const summary = `Customer inquired about ${issue.replace("_", " ")} for ${ord.orderId}`;
    ticketLines.push(
      [ticketId, ord.phone, ord.orderId, issue, status, ord.createdAt, csvEscape(summary)].join(",")
    );
  }

  fs.writeFileSync(path.join(dataDir, "tickets.csv"), ticketLines.join("\n") + "\n", "utf-8");
  console.log(`Generated ${orderLines.length - 1} orders and ${ticketLines.length - 1} tickets.`);
}

main();
