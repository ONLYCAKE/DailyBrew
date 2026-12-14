# Daily Brew — Tech Intern Take-Home Assignment

Daily Brew is a fictional D2C coffee brand selling cold brew, roasted coffee beans, and instant coffee. This repository implements all three parts of the assignment:

- **Part B (Python):** Brew Buddy AI customer assistant — unoptimized baseline vs. BM25 + intent-routing optimization.
- **Part C (Next.js + SQLite):** Internal Order Support Dashboard (`/support`) with order search, open tickets, editable suggested replies, and operational flags.
- **Part A (Next.js):** Reusable mobile-first Product Page template (`/products/classic-cold-brew`, `/products/hazelnut-cold-brew`) and date-controlled Offer Banner.

---

## 1. Repository Structure

```text
daily-brew/
├── AGENTS.md
├── AI_NOTES.md
├── README.md
├── .env.example
├── .gitignore
├── requirements.txt
├── kb/                      # 15 Markdown KB entries (kb-001 to kb-015)
├── kb_keywords.json         # Hinglish & synonym retrieval keywords
├── eval/                    # 15 evaluation questions + expected.md
├── llm.py                   # Google Gemini API wrapper (usage_metadata)
├── baseline.py              # Unoptimized baseline (sends full KB)
├── retrieval.py             # BM25 retrieval over KB + kb_keywords.json
├── brewbuddy.py             # Optimized Brew Buddy (BM25 + medical + order-status)
├── compare.py               # Baseline vs. Optimized comparison & results_table.md
├── test_brewbuddy.py        # Part B unit tests
├── docs/
│   ├── PRD.md
│   ├── VIDEO_CHECKLIST.md
│   └── SUBMISSION_CHECKLIST.md
└── web/                     # Next.js 16 App Router (Parts A & C)
    ├── config/offer.json
    ├── data/
    │   ├── products/        # classic-cold-brew.json, hazelnut-cold-brew.json
    │   ├── orders.csv       # 1,000 seeded orders
    │   ├── tickets.csv      # 60 seeded tickets
    │   └── daily-brew.sqlite
    ├── scripts/             # generate-orders.ts, load-db.ts, test-part-a.ts, test-support.ts
    └── src/
        ├── app/
        │   ├── page.tsx
        │   ├── support/page.tsx
        │   ├── products/[slug]/page.tsx
        │   └── api/         # orders, tickets, flags
        ├── components/      # ui/, support/, products/
        ├── lib/             # db.ts, phone.ts, replies.ts, flags.ts, offer.ts, products.ts
        └── types/
```

---

## 2. Prerequisites

- **Python:** 3.11+ (tested on Python 3.14)
- **Node.js:** 20.9+ (tested on `v26.15.0`)
- **npm:** tested on `11.21.3`
- **Gemini API Key:** for running Part B live LLM calls

---

## 3. Installation & Setup (Windows PowerShell)

### Part B (Python)
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Add your GEMINI_API_KEY and LLM_MODEL=gemini-3.5-flash-lite to .env
```

### Parts A & C (Next.js + SQLite)
```powershell
cd web
npm install
npx tsx scripts/generate-orders.ts
npx tsx scripts/load-db.ts
npm run dev
```

Open `http://localhost:3000`, `http://localhost:3000/support`, or `http://localhost:3000/products/classic-cold-brew`.

---

## 4. Part B — Brew Buddy

**Flow:** `Customer question → Medical safety check (force kb-003, never skip LLM) → Order-status shortcut (skip LLM) → BM25 top-3 retrieval → Gemini (when needed) → Response & actual usage_metadata`

- **Baseline (`baseline.py`):** Sends all 15 KB files on every question.
- **Optimized (`brewbuddy.py`):** Uses `rank_bm25` (`retrieval.py`) with `kb_keywords.json` (Hinglish & synonyms) to retrieve top-3 entries, sends only original KB text to Gemini, force-includes `kb-003` for medical queries, and skips Gemini for genuine order-status queries (`order_status`).
- **Cost formula:**
  - `cost_per_question_USD = (avg_input_tokens * 0.30 + avg_output_tokens * 2.50) / 1,000,000`
  - `cost_per_1000_questions_INR = cost_per_question_USD * 1000 * USD_TO_INR`
  - Pricing for `gemini-3.5-flash-lite` (`$0.30` / 1M input, `$2.50` / 1M output) from `https://ai.google.dev/gemini-api/docs/pricing` (checked `2026-12-14`). Free-tier usage has $0 actual billing; list-price estimates are used for fair comparison.
- **Run:** `python -m unittest test_brewbuddy.py -v` and `python compare.py --run` (or `python compare.py --report` after manual grading in `eval/manual_grades.json`).

---

## 5. Part C — Order Support Dashboard (`/support`)

- **Search:** `GET /api/orders?q=...` normalizes Indian phone numbers (`+91`, `91-`, spaces), detects `DB...` order IDs, or searches by AWB, returning all customer orders newest first.
- **Open Tickets:** `GET /api/tickets` returns open tickets newest first with the customer's latest order and an editable deterministic suggested reply (`src/lib/replies.ts`).
- **Operational Flags:** `GET /api/flags?today=YYYY-MM-DD` flags `shipped` orders strictly older than 7 days relative to `TODAY`, and customers with `COUNT(open tickets) > 1` via SQL aggregation.
- **1 Lakh Orders Question:** With 100,000 orders, exact lookups by `customer_phone`, `order_id`, and `awb` remain fast (`O(log N)`) using SQLite B-tree indexes (`idx_orders_phone`, `PRIMARY KEY`, `idx_orders_awb`), verified with `EXPLAIN QUERY PLAN`. A composite index on `(customer_phone, created_at DESC)` is a recommended optimization to eliminate the temp B-tree sort on newest-first queries. SQLite handles 1 lakh read-heavy records comfortably; PostgreSQL would be preferred for high-concurrency multi-writer workloads.

---

## 6. Part A — Product Pages & Offer Banner

- **Routes:** `/products/classic-cold-brew` and `/products/hazelnut-cold-brew` share one `ProductPage` component; unknown slugs return `404` (`notFound()`).
- **Data:** All product copy, benefits, ingredients, FAQs, and demo reviews live in `web/data/products/*.json`. Discount percentage is computed dynamically (`((mrp - price) / mrp) * 100`).
- **Offer Banner:** Controlled by `web/config/offer.json` using inclusive UTC calendar dates (`start_date` to `end_date`), with `?today=YYYY-MM-DD` demo override. Invalid or inactive configs fail closed (banner hidden).
- **Safe-release strategy:** Deploy to a preview environment → QA both product pages at `375px` width → test `?today=` before, during, and after the offer window → toggle `active: false` to disable an offer → roll back to the previous known-good deployment if issues occur.

---

## 7. Dubai Expansion (Bonus)

To expand Daily Brew to Dubai without duplicating the application, introduce a country configuration layer (`IN` / `AE`) controlling currency (`INR` / `AED`), delivery windows, and courier partners (e.g., Aramex/Fetchr). Share the core product template and base KB while adding country-specific KB overrides filtered by country during BM25 retrieval, language-aware English/Arabic responses with RTL layout support (`dir="rtl"`), and separate evaluation datasets per market.

---

## 8. What I Would Do With Another Week

1. Complete manual grading of all 15 baseline vs. optimized answers and expand `eval/questions.txt` to 50+ edge cases.
2. Add authentication/RBAC before exposing `/support` beyond local use.
3. Add structured logging and latency/token dashboards.
4. Add Playwright end-to-end tests for `/support` and `/products/[slug]` at `375px` width.
5. Add cart/checkout and real courier tracking webhooks if the storefront becomes transactional.

---

## 9. Known Limitations & Disclaimer

- Daily Brew is a fictional demonstration project; all products, reviews, orders, and tickets are synthetic demo data.
- `Add to Cart` and `Copy Reply` are UI/demo actions (no real payment, checkout, or email/WhatsApp sending).
- `results_baseline.json` and manual grading in `eval/manual_grades.json` must be run/completed locally with your Gemini API key.
