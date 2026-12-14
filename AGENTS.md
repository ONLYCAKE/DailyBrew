# AGENTS.md — Daily Brew

This file defines the authoritative engineering, architecture, and AI-development rules for the **Daily Brew** Tech Intern take-home assignment.

> **Authoritative Specification:** `docs/PRD.md` is the authoritative project specification. Do not silently change its technology stack, requirements, data rules, implementation order, or acceptance criteria. If a requirement is unclear, explicitly identify it and ask before making a consequential change.

---

## 1. Project Context

Daily Brew is a fictional D2C coffee company selling cold brew, coffee beans, and instant coffee.

The project contains three parts:
- **Part B:** Brew Buddy AI customer assistant (mandatory).
- **Part C:** Internal order support tool.
- **Part A:** Product page template and offer banner.

**Implementation order:** `Part B → Part C → Part A`

---

## 2. Technology Stack (DO NOT CHANGE)

### Part B
- Python 3.11+
- `rank_bm25`
- `python-dotenv`
- Gemini free tier or Groq free tier (provider will be selected later)
- Provider SDK or `requests`

### Parts A and C
- One Next.js application using App Router
- TypeScript
- Tailwind CSS
- `shadcn/ui`
- React Bits (for a maximum of a few tasteful animations)
- Next.js route handlers

### Part C Database
- SQLite
- `better-sqlite3`
- Indexed database queries

---

## 3. Repository Conventions

```text
daily-brew/
│
├── AGENTS.md
├── AI_NOTES.md
├── README.md
├── .env.example
├── .gitignore
├── requirements.txt
│
├── ai-logs/
│
├── kb/
│
├── eval/
│
├── baseline.py
├── llm.py
├── kb_keywords.json
├── retrieval.py
├── brewbuddy.py
├── compare.py
│
├── results_baseline.json
├── results_mine.json
├── results_table.md
│
└── web/
    ├── app/
    │   ├── products/
    │   │   └── [slug]/
    │   │       └── page.tsx
    │   ├── support/
    │   │   └── page.tsx
    │   └── api/
    │
    ├── components/
    ├── data/
    │   ├── products/
    │   ├── orders.csv
    │   └── tickets.csv
    │
    ├── config/
    ├── scripts/
    └── lib/
```

Part B files must remain at the repository root as specified in the project PRD:
- `/kb`
- `/eval`
- `baseline.py`
- `llm.py`
- `kb_keywords.json`
- `retrieval.py`
- `brewbuddy.py`
- `compare.py`

Part A and Part C must share one Next.js application inside `/web`:
- `/web/app/products/[slug]`
- `/web/app/support`
- `/web/app/api`
- `/web/components`
- `/web/data/products`
- `/web/data`
- `/web/config`
- `/web/scripts`
- `/web/lib`

---

## 4. Critical Part B Rules (Brew Buddy AI Assistant)

1. Preserve the original five knowledge-base entries (`kb-001` through `kb-005`) exactly as supplied in the assignment.
2. Add 10–15 additional realistic entries.
3. Every KB file must contain **exact** three fields: `id`, `topic`, and `text`.
4. Never add keywords inside KB files.
5. Keep additional retrieval keywords in `kb_keywords.json`.
6. Never send retrieval keywords to the LLM.
7. Preserve the original baseline behavior (`baseline.py`).
8. The baseline must send the entire unmodified knowledge base.
9. Implement BM25 retrieval in the improved assistant (`retrieval.py` / `brewbuddy.py`).
10. Retrieve only the top 2–3 relevant entries.
11. Medical keywords must always force-include `kb-003`.
12. Never skip the LLM for medical questions.
13. Skip the LLM for genuine order-status questions using rules and Hinglish detection.
14. Do not accidentally classify general delivery-duration questions as order-status requests.
15. Unsupported questions must trigger the defined fallback.
16. Record retrieved KB IDs in optimized results.
17. Never fabricate token usage or evaluation results.

---

## 5. Critical Part C Rules (Internal Order Support Tool)

1. Generate approximately 1,000 orders in `orders.csv`.
2. Preserve the four supplied sample orders.
3. Extend `tickets.csv` to approximately 40–80 records.
4. Use seeded random generation.
5. Use SQLite through `better-sqlite3`.
6. Create only the specified `orders` and `tickets` tables.
7. Use parameterized SQL queries.
8. Normalize phone numbers before searching.
9. Search by phone, order ID, and AWB.
10. Return all customer orders newest first.
11. Use deterministic suggested reply templates.
12. Make suggested replies editable.
13. Handle customers without orders.
14. Identify delayed shipments using the exact PRD rule: `status` is `shipped` AND `created_at` is older than seven days relative to `TODAY`.
15. Identify customers with more than one open ticket.
16. Support configurable `TODAY`.
17. Verify indexes using `EXPLAIN QUERY PLAN`.

> Do not invent a `shipped_at` requirement or replace the specified delayed-shipment calculation.

---

## 6. Critical Part A Rules (Product Page Template & Offer Banner)

1. Product information must come from JSON.
2. Use one reusable `ProductPage` component.
3. Create Classic and Hazelnut product JSON files.
4. Do not hardcode product content inside components.
5. Use a JSON offer configuration.
6. Offer visibility must respect start and end dates.
7. Support the demonstration date override.
8. Hide the banner if its configuration is invalid.
9. Verify the page at `375px` width.
10. Unknown product slugs must return `404`.

---

## 7. Code Quality Rules

- Prefer simple, readable, and maintainable code.
- Use TypeScript types where appropriate.
- Avoid unnecessary abstractions.
- Avoid unexplained dependencies.
- Do not over-engineer.
- Use clear error handling.
- Validate external inputs.
- Never expose secrets.
- Keep functions focused.
- Follow existing project conventions.

---

## 8. AI Development Rules

- Work only on the current requested phase.
- Never implement future phases without permission.
- Provide complete files with exact paths.
- Never provide partial snippets when a complete file is requested.
- Explain important technical decisions.
- Provide exact verification commands.
- Never claim a test passed unless it was actually executed.
- Identify uncertainty instead of guessing.

---

## 9. Security Rules

- Never commit API keys.
- Keep actual secrets inside `.env`.
- Provide `.env.example` with placeholders.
- Never expose private environment variables in frontend code.
- Exclude `.env`, `node_modules`, `.next`, Python caches, and generated database files from Git.

---

## 10. Documentation Rules

Maintain:
- `AGENTS.md`
- `AI_NOTES.md`
- `README.md`
- `ai-logs/`

`AI_NOTES.md` must document three genuine AI mistakes and one genuine decision made against AI's recommendation. Do not fabricate AI mistakes or development results.
