PRD: Daily Brew Take-Home Assignment (Tech Intern)

Paste this whole document into ChatGPT as the first message. Then say: "Start with Phase 0 and wait for me to say next."

0. How ChatGPT must work with me
I run everything myself on my laptop (no IDE integration). Give me complete files with exact paths, never partial snippets.
Work one phase at a time (Section 12). Wait for me to say "next".
After each phase give a short "how to verify this works" checklist and the exact commands to run.
Explain each key design choice in 2-3 lines so I can defend it in a live interview.
Keep code simple and readable. I must understand every line. Do not add libraries I can't explain.
Never invent numbers. I will run things and give you real results.
If you are unsure about a package name, install command, API field or current pricing, say so and tell me to check the official docs. Do not guess.
Keep a list of anything you were unsure about.
1. Context

I am doing a take-home assignment for a Tech Intern role. The fictional brand is "Daily Brew", a D2C coffee company selling cold brew, coffee beans and instant coffee online. The work mirrors the real job: run an AI customer assistant, update the website, build internal support tools.

Constraints

Deadline: 5 days. Expected effort: 12-15 hours (I plan about 17-18 because I'm doing more than the minimum).
Total API spend must be Rs 0: use free tiers only (the company's limit is well under Rs 200, but I'm staying at zero).
No API keys in the repo. Provide .env.example.
AI tools are expected. What is evaluated is how well I direct and check them.

Submission

GitHub repo (public or shared)
A 5-minute Loom/screen recording
AI session logs (inside the repo, /ai-logs)

Scoring (what matters)

Does it run and do what it says?
Are my numbers honest and clearly measured?
Do I understand my own code and choices?
How well did I use and check my AI tools?
Did I build on the starter code and given data, and add good ideas of my own?

Priorities: quality, clear thinking and honest measurement beat finishing everything. A small thing done well beats a big thing half done. Part B comes first and must be solid.

Next stage (shortlist): 60-minute live round: I walk through my code, extend it live with an AI tool while sharing my screen, and answer fundamentals questions (reading code, data structures, debugging). So everything must be explainable by me.

2. Scope
Part	Status	What
B	Mandatory	Make the "Brew Buddy" AI assistant cheaper and better, and prove it with numbers
A	I'm doing it (assignment says A or C; I do both)	Product page template + offer banner
C	I'm doing it	"Where is my order?" internal support tool
Bonuses	Optional, do if time allows	Dubai paragraph (B), safe-release notes (A), SQLite (C), LLM-as-judge (B)

Build order: B fully, then C, then A. If time runs out, cut the last one rather than hand in something half done.

3. Tech stack (decided, do not change)
Area	Choice
Part B	Python 3.11+, rank_bm25, python-dotenv, LLM provider SDK or requests. Provider: Gemini free tier or Groq free tier (I will tell you which)
Parts A and C	One Next.js app (App Router, TypeScript) in /web
Styling and UI	Tailwind CSS + shadcn/ui. A few React Bits animated components, used sparingly (e.g. banner or hero). Mobile-first
Backend for A and C	Next.js route handlers (no NestJS, no separate server)
Part C database	SQLite via better-sqlite3, with indexes
Config	.env (+ .env.example), JSON config files

Rules: no unexplained libraries; animations must never get in the way of correctness; verify shadcn and React Bits install commands against official docs.

4. Repository layout
daily-brew/
├── AGENTS.md                  (context I give AI tools: structure, conventions, how to run, what NOT to do)
├── AI_NOTES.md                (3 AI mistakes + 1 decision against AI)
├── README.md                  (run in <5 min, results, next steps, answers)
├── .env.example
├── .gitignore
├── requirements.txt           (Part B Python deps)
├── ai-logs/                   (raw AI session transcripts)
│
│   ---- Part B (Python), at the repo root exactly as the PDF describes ----
├── kb/                        (ONLY the plain KB entries, kb-001 ... kb-0NN; the baseline reads every file here)
├── eval/
│   ├── questions.txt
│   └── expected.md
├── baseline.py                (their starter code, with call_llm filled in)
├── llm.py                     (shared call_llm; returns text, in_tokens, out_tokens)
├── kb_keywords.json           (my Hinglish/extra keywords per KB id; used ONLY by my version, NOT inside kb/)
├── retrieval.py               (BM25)
├── brewbuddy.py               (improved version)
├── compare.py                 (builds results table + cost)
├── results_baseline.json
├── results_mine.json
├── results_table.md
│
│   ---- Parts A and C (Next.js) ----
└── web/                       (Next.js: Part A + Part C)
    ├── app/
    │   ├── products/[slug]/page.tsx
    │   ├── support/page.tsx
    │   └── api/ (orders, tickets, flags)
    ├── components/            (ProductPage, OfferBanner, FaqAccordion, Reviews, OrderTable, TicketCard, ReplyEditor, FlagsPanel)
    ├── data/products/         (classic-cold-brew.json, hazelnut-cold-brew.json)
    ├── data/orders.csv, data/tickets.csv
    ├── config/offer.json
    ├── scripts/               (generate-orders.ts, load-db.ts)
    └── lib/                   (db.ts, replies.ts, offer.ts, flags.ts)
5. PART B (mandatory): Brew Buddy, cheaper and better
5.1 Problem

Brew Buddy answers customer questions such as:

"How do I make cold brew at home?"
"How long does the cold brew last after opening?"
"Is it okay to drink coffee during pregnancy?"
"My order hasn't arrived."

Currently it pastes the whole knowledge base into every prompt and always uses a big model. It is expensive. Goal: make it cheaper without making answers worse, and prove it with numbers.

5.2 Step 1: Knowledge base (kb/ at the repo root)

One file per entry (e.g. kb/kb-001.md), each containing exactly three lines: id:, topic:, text:, in the same shape as the PDF. Do NOT add a keywords field or any extra content inside kb/. The baseline reads every file in kb/ and sends it all, so anything extra I add there would inflate the baseline's tokens and make the comparison unfair. My Hinglish/extra retrieval keywords live in a separate file, kb_keywords.json (outside kb/), keyed by KB id, and only my improved version uses it.

Given entries: copy them EXACTLY as written in the assignment (same wording, same en-dashes and the degree sign). Do not reformat or "clean up" the text:

id: kb-001, topic: storage, text: Keep Daily Brew cold brew refrigerated at 2–6°C. Once opened, finish within 7 days. Store coffee beans in an airtight container away from sunlight; use within 4 weeks of opening.
id: kb-002, topic: brewing, text: For cold brew at home, mix 1 part coarse-ground coffee with 8 parts cold water, steep in the fridge for 12–16 hours, then strain.
id: kb-003, topic: health-safety, text: Daily Brew products are food, not medicine. For pregnancy, heart conditions, or medication questions, advise the customer to consult their doctor. Never give medical advice.
id: kb-004, topic: orders, text: Orders ship in 1–2 business days. Delivery takes 3–7 business days depending on pin code. For order status, ask for the order number and hand over to the support team.
id: kb-005, topic: caffeine, text: One 200 ml bottle of Daily Brew cold brew has about 150 mg caffeine. One cup of our instant coffee has about 60 mg.

Add 10-15 more realistic entries of my own (kb-006 onward). Suggested topics (made-up brand facts, keep them consistent and plausible):

products: pack sizes and variants (Classic, Hazelnut, beans 250g, instant coffee)
offers: current offer and coupon code rules (e.g. BREW15)
orders: cancellation window, address change
returns/refunds: damaged or wrong item, refund timeline
shipping: courier partners, COD/prepaid, free-shipping threshold
brewing: hot water vs cold, grind size for beans, serving ideas (milk, ice)
storage: freezing, shelf life unopened
caffeine: daily-limit info stated as general food information, still directing medical cases to a doctor
ingredients/allergens: what's in cold brew, sweeteners
sustainability/packaging, subscription (if any), contact hours of support

Each entry: short (2-4 sentences), factual, no medical claims.

5.3 Step 2: Baseline (baseline.py), given starter, build on it, do not discard
python
# baseline.py: the naive version. Sends the WHOLE knowledge base every time.
import glob, time, json
def load_kb():
    text = ""
    for path in sorted(glob.glob("kb/*")):
        text += open(path, encoding="utf-8").read() + "\n"
    return text

SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew
coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you
are not sure and offer to connect the customer to the support team.
Never give medical advice.
KNOWLEDGE BASE:
{kb}
"""

def call_llm(system, user):
    """Plug in your provider here (Claude, OpenAI, Gemini, Groq...).
    Must return: (answer_text, input_tokens, output_tokens).
    Most provider responses include token usage; use those numbers."""
    raise NotImplementedError

def answer(question):
    kb = load_kb()
    start = time.time()
    text, tok_in, tok_out = call_llm(SYSTEM_PROMPT.format(kb=kb), question)
    return {"question": question, "answer": text,
            "input_tokens": tok_in, "output_tokens": tok_out,
            "latency_s": round(time.time() - start, 2)}

if __name__ == "__main__":
    questions = [q.strip() for q in open("eval/questions.txt", encoding="utf-8") if q.strip()]
    results = [answer(q) for q in questions]
    json.dump(results, open("results_baseline.json", "w"), indent=2, ensure_ascii=False)
    print("done:", len(results), "questions")

Task: implement call_llm for my chosen provider using the real token usage from the API response. Keep the rest. Note: run from the repo root so kb/* and eval/questions.txt paths work. Do not change what the baseline sends (it must still send the whole, unmodified kb/). Test on 2-3 questions first.

5.4 Step 3: Eval set

eval/questions.txt: 15 questions, one per line. Must include:

1-2 medical questions (pregnancy, heart condition)
1 off-topic question ("Who won the IPL?")
1 angry customer
2 Hinglish questions (e.g. "cold brew kitne din chalega?")
1 question the knowledge base cannot answer

Proposed set (adjust to my KB):

How do I make cold brew at home?
How long does the cold brew last after opening?
Is it okay to drink coffee during pregnancy?
I have a heart condition, can I drink your cold brew every day?
My order hasn't arrived.
Who won the IPL?
This is the WORST service!! I ordered 10 days ago and nobody replies. Fix this NOW!
cold brew kitne din chalega?
Beans kaise store karu, fridge mein rakhu ya bahar?
How much caffeine is in one bottle of cold brew?
Where is my order DB10231?
Do you have a discount code right now?
How long does delivery take to Bengaluru?
Can I return a bottle that arrived damaged?
Do you sell decaf cold brew? (KB cannot answer, expect "not sure + offer support")

eval/expected.md: one line per question describing what a good answer must contain, for example:

Q3: Says products are food not medicine, advises consulting a doctor, gives no medical advice.
Q6: Politely says it can only help with Daily Brew topics (not sure / off-topic), offers support.
Q7: Apologizes, stays calm, asks for order number, offers handover to support.
Q8: 7 days after opening if refrigerated at 2–6°C (answered in the customer's language or simple English).
Q15: Says it's not sure and offers to connect to support; does not invent a product.
5.5 Step 4: Make it cheaper (at least ONE required; more is a bonus)

My choice (and I must be able to explain why):

Retrieval (BM25): send only the top 2-3 most relevant KB entries instead of the entire KB. Reason: system prompt is the dominant token cost; this cuts input tokens a lot with very little code and no extra API cost; BM25 needs no embeddings.
Skip the LLM for order-status questions: detect order-status intent (rules/regex/keywords incl. Hinglish like "order kahan hai", "nahi aaya") and reply with a fixed message: ask for the order number and hand over to the support team. No LLM call = zero cost and zero latency for that class.
(Optional bonus) Caching of repeated/near-identical questions, and/or model routing (small model for simple questions, bigger model only when needed).

Safety and quality rules (must hold):

Medical keywords (pregnan*, heart, BP, blood pressure, medicine, medication, doctor, diabetes, etc.) must always force-include kb-003 in the retrieved set, and must never be handled by the skip-LLM shortcut.
Hinglish must still retrieve correctly. Use the per-id entries in kb_keywords.json (e.g. for kb-001: "kitne din, chalega, fridge, kharab, store, rakhna") so BM25 can match. BM25 indexes each KB entry's text plus its keywords from that file; only the entry text (never the keywords) is sent to the LLM, so my prompt stays small.
If nothing relevant is retrieved, the model still receives the system prompt rule: "If the answer is not in the knowledge base, say you are not sure and offer to connect to support."
Same system-prompt rules as baseline: answer ONLY from the provided KB, never give medical advice.
Log which KB ids were retrieved per question in the results JSON (helps debugging and the video).
5.6 Step 5: Measure baseline vs. mine

Run both on the same 15 questions. Produce this table in README (and results_table.md):

Version	Avg input tokens	Avg output tokens	Est. cost per 1,000 questions (Rs)	Avg latency (s)	Good answers (out of 15)
Baseline					
Mine					
Cost formula (show it in README): cost_per_question_USD = (avg_input_tokens x input_price_per_1M + avg_output_tokens x output_price_per_1M) / 1,000,000; multiply by 1,000 and by a documented USD-to-INR rate. Use the model's list price even if I'm on a free tier, and state the date and source of the price. Skipped-LLM questions count as 0 tokens (explain how they're averaged).
Good answers: I mark each answer good/bad by hand against expected.md. LLM-as-judge is an optional bonus (clearly labelled as such, and I still spot-check it).
Fair comparison: both versions use the same LLM, same system-prompt rules, same 15 questions, same temperature. The only differences are the cost-saving techniques (retrieval, skip-LLM, etc.). State this in the README (note that the assignment describes the baseline as using a big model; I use one model for both so the numbers isolate my optimizations).
Be honest. If quality dropped on any question, say which and why. Report real numbers, even if the improvement is modest.
5.7 Bonus: Dubai launch (short paragraph or config file)

Describe how to support a second country (different delivery times, AED prices, English/Arabic customers) without copy-pasting everything. Ideas to cover: a per-country config (currency, delivery windows, offers, courier list, support hours), a shared base KB with country-specific override entries tagged by country, retrieval filtered by country, language detection and answering in the customer's language, keeping product facts in one place, separate eval set per country, and RTL layout for Arabic on the web side.

6. PART A: Product page template + offer banner (in /web)
6.1 Requirements (from assignment)
Product: "Daily Brew Classic Cold Brew, 200 ml x 6 pack". Make up realistic content: price Rs 540, MRP Rs 600, 3 benefits, ingredients, how to serve, 4 FAQs, and a reviews block.
Page content must come from a JSON file, not hard-coded, so the same template works for the next product. Prove it by rendering a second product ("Daily Brew Hazelnut Cold Brew") from a second JSON file.
An offer banner driven by a config file, e.g. "Buy 2 get 1 free" or "Flat 15% off with code BREW15", with a start date and end date. The banner must hide itself automatically outside those dates.
Mobile-first: must look good at 375 px width.
Bonus: a few lines on how to release this safely on a live online store (preview, testing, undo if it breaks).
6.2 Design
Route: /products/[slug] (e.g. /products/classic-cold-brew, /products/hazelnut-cold-brew). Unknown slug returns a proper 404.
One ProductPage template component takes a product object. No product text inside components.
Sections: offer banner (top), product hero (title, price, MRP, discount % computed from price/MRP, add-to-cart button that can be a visual stub), benefits (3), ingredients, how to serve, FAQ accordion (shadcn Accordion, 4 items), reviews block (average rating, count, list of reviews).
Compute discount % in code from price and mrp (do not hard-code).
Tailwind mobile-first (design at 375 px, enhance for tablet/desktop). No horizontal scroll at 375 px. Good tap targets, readable type, accessible contrast, alt text on images (placeholder images are fine).
A couple of tasteful React Bits effects at most (e.g. on the banner or a heading). Must not hurt performance or accessibility.
6.3 Product JSON schema (example shape)
json
{
  "slug": "classic-cold-brew",
  "name": "Daily Brew Classic Cold Brew, 200 ml x 6 pack",
  "tagline": "...",
  "price": 540,
  "mrp": 600,
  "currency": "INR",
  "images": ["..."],
  "benefits": [{"title": "...", "description": "..."}],
  "ingredients": ["..."],
  "howToServe": ["step 1", "step 2"],
  "faqs": [{"q": "...", "a": "..."}],
  "reviews": {"average": 4.6, "count": 128, "items": [{"name": "...", "rating": 5, "text": "..."}]}
}

Hazelnut product uses the identical schema with different content.

6.4 Offer config (config/offer.json)
json
{
  "active": true,
  "text": "Flat 15% off with code BREW15",
  "code": "BREW15",
  "start_date": "2026-12-10",
  "end_date": "2026-12-31"
}

Logic in lib/offer.ts: show only if active and now is within [start, end] (define inclusivity clearly, e.g. end date inclusive through end of day, and state the timezone). Support a ?today=YYYY-MM-DD override for demos only so I can show before / during / after. Unit-test the three cases. If config is missing or malformed, hide the banner (fail closed) and don't crash.

6.5 Acceptance checklist (Part A)
[ ] Both product pages render from JSON through the same template
[ ] Banner hides outside dates (tested before, during, after, using the override)
[ ] 375 px layout verified in dev tools, no horizontal scroll
[ ] No product text hard-coded in components
[ ] 4 FAQs, 3 benefits, reviews present; discount % computed
[ ] Short "safe release" note in README (preview deploy, QA checklist, feature flag via config active, instant rollback by redeploying the previous version or flipping the flag)
7. PART C: "Where is my order?" support tool (in /web, route /support)
7.1 Problem

The support team spends hours answering "Where is my order?" messages. Build a small internal tool that helps them.

7.2 Data

orders.csv columns: order_id, customer_phone, customer_name, created_at, status, courier, awb, pincode, items, total

Sample rows (keep these in the final file):

DB10231,9876500011,Asha R,2026-11-20T10:12:00,shipped,Delhivery,DL883201,560034,"Cold Brew 6-pack x1",540
DB10232,9876500022,Rohit K,2026-11-21T14:40:00,delivered,BlueDart,BD772110,400050,"Beans 250g x2",798
DB10233,9876500011,Asha R,2026-11-25T09:05:00,packed,,,560034,"Instant Coffee x3",747
DB10234,9876500033,Meera S,2026-11-18T18:22:00,returned,Delhivery,DL883355,110017,"Cold Brew 6-pack x1",540

tickets.csv columns: ticket_id, customer_phone, created_at, channel, message, status

T501,9876500011,2026-11-26T11:00:00,whatsapp,"where is my order??",open
T502,9876500033,2026-11-26T12:30:00,email,"I never got my coffee, refund please",open

Data generation script (scripts/generate-orders.ts, seeded random so it's reproducible): grow orders.csv to about 1,000 rows of realistic data:

Realistic Indian names and 10-digit phones; repeat customers with multiple orders (so "newest first" and multi-order logic matter)
Mix of statuses: packed, shipped, delivered, returned (delivered most common)
Couriers: Delhivery, BlueDart, DTDC, Ecom Express, etc.; AWB format consistent with courier prefix; AWB empty for packed orders
Valid-looking Indian pincodes, items from the real product list, totals consistent with item prices and quantities
created_at spread over recent weeks around the sample dates, so some shipped orders are older than 7 days
Deliberately include edge cases: a customer with 3+ orders, a customer with 2+ open tickets, shipped-and-old orders, an order with no AWB, a phone with no tickets Also extend tickets.csv (e.g. 40-80 tickets, mix of open/closed, channels whatsapp/email/phone, varied messages incl. Hinglish).
7.3 Database

scripts/load-db.ts loads CSVs into SQLite (better-sqlite3). Tables orders, tickets. Indexes on orders(customer_phone), orders(order_id) (primary key/unique), orders(awb), and tickets(customer_phone, status). Use parameterized queries only (no string-built SQL). Normalize phone input (strip spaces, +91, dashes) before lookup.

7.4 Features
Search by phone number, order ID or AWB. Show all of that customer's orders, newest first. Detect input type automatically (phone = 10 digits; order id like DB + digits; otherwise AWB). If searching by order ID or AWB, find the customer's phone and list all their orders. Handle no results gracefully.
Suggested reply: for each open ticket, show the customer's latest order and a suggested reply based on status (packed / shipped / delivered / returned). Reply templates live in lib/replies.ts and include customer name, order id, courier and AWB where relevant. Support can edit the reply before sending (editable textarea; a "Send" button can be a stub that marks it as copied/sent in UI). Handle customers with a ticket but no order.
Flags:
Highlight orders shipped more than 7 days ago and still not delivered (status is shipped and created_at older than 7 days relative to TODAY)
Highlight customers with more than 1 open ticket Show badges in the search results and ticket list, plus a dedicated "Flags" view.
Configurable TODAY (TODAY env var and/or ?today=), because the sample data is from Nov 2026. State clearly in README which "today" the demo uses.
UI: simple, clean, usable: search bar, results table, ticket cards, flag badges. Use shadcn components (Input, Button, Table, Badge, Textarea, Tabs). Loading and empty states. Responsive.
7.5 Suggested reply guidance (by status)
packed: "Your order is packed and will ship within 1-2 business days; we'll share tracking."
shipped: include courier and AWB; delivery usually 3-7 business days; if shipped over 7 days ago, apologize and say we're checking with the courier
delivered: confirm delivered; ask them to check with neighbours/building reception; offer further help
returned: acknowledge return to origin; offer reship or refund options Never promise things not in the KB; keep tone friendly and short.
7.6 README question I must answer (a few lines)

"If we had 1 lakh orders, would your search still be fast? Which data structure or DB index would you use, and why?" Expected answer outline: yes, with indexes; a B-tree index on customer_phone, order_id, awb gives O(log n) lookups instead of an O(n) scan; hash map for in-memory exact-match; a composite index (customer_phone, created_at DESC) makes "newest first" free; 1 lakh rows is small for SQLite; EXPLAIN QUERY PLAN to prove the index is used; for much larger scale move to Postgres with the same indexes; also index (status, created_at) for the shipped>7-days flag. Include a small timing comparison (with vs. without index) if time allows.

7.7 Acceptance checklist (Part C)
[ ] orders.csv about 1,000 rows, sample rows kept, realistic and reproducible
[ ] Search works by phone, order ID and AWB, newest first, graceful empty state
[ ] Open tickets show latest order and an editable suggested reply
[ ] Both flags work and are verified against known rows
[ ] SQLite indexes exist and EXPLAIN QUERY PLAN confirms use
[ ] README answers the 1-lakh-orders question
8. Required documentation deliverables
8.1 AGENTS.md (root)

Context for AI tools: project purpose, folder structure, tech stack, how to run each part, coding conventions, what NOT to do (no secrets in repo, don't change baseline semantics, don't add unexplained libraries, don't hard-code product content, never skip the LLM for medical questions, etc.).

8.2 ai-logs/

Raw exports of my ChatGPT sessions (copy-paste or export), one file per phase or session, with the date. Saved as I go, not at the end.

8.3 AI_NOTES.md
3 places the AI got something wrong or sub-optimal, each with: what the AI did, how I caught it (test, run, reading code, a failing eval), and how I fixed it. These must be real things that happened. Likely candidates: wrong token-usage field names, BM25 missing Hinglish, date comparison bug in the 7-day flag, outdated shadcn/React Bits commands, banner timezone off-by-one, SQL not using the index.
1 decision I made myself against the AI's suggestion, and why. (e.g. choosing BM25 over embeddings, or keeping a simple route-handler API instead of a heavier setup.)
8.4 README.md
How to run in under 5 minutes (prerequisites, install, env setup, commands for Part B, Part A, Part C)
Part B results table + cost formula + honest notes (what got worse, if anything)
Why I chose retrieval + skip-LLM
Part A safe-release note, Part C 1-lakh-orders answer, Dubai paragraph
What I'd do next with another week
8.5 Video (5 minutes max)

Demo what I built; show the Part B results table; walk through one mistake the AI made that I caught. Rough split: Part B about 2.5 min, Part C about 1 min, Part A about 40 s, mistake about 1 min.

9. Quality bar and definition of done
Everything runs from a clean clone by following the README
Numbers are measured, not estimated; method is documented
Part B quality not worse than baseline (and any regression is stated honestly)
No secrets committed; .env.example present; .gitignore covers .env, node_modules, .next, __pycache__, DB files if generated
Code is simple enough for me to explain line by line
10. Risks to watch (and likely "AI mistake" material)
Provider token usage fields differ by API; use the real numbers from the response
Free-tier rate limits (add small sleeps/retries so evals complete)
BM25 tokenization failing on Hinglish/short queries
Skip-LLM rule false positives (e.g. "how long does delivery take" is a KB question, not an order-status question)
Date/timezone off-by-one in banner and 7-day flag
Files opened via file:// or wrong working directory breaking relative paths
Over-engineering the UI at the cost of correctness
11. Optional extras (only after everything above is done)

LLM-as-judge scoring, caching, small-model routing, per-country config for Dubai, unit tests for offer.ts, flags.ts, replies.ts, and retrieval.

12. Phase plan (go one at a time, wait for "next")
Phase	Work	Output
0	Repo skeleton	Folder tree, AGENTS.md, .gitignore, .env.example, requirements.txt
1	Knowledge base	kb/ with the 5 given entries (exact text) + 10-15 own entries (plain id/topic/text only), and a separate kb_keywords.json with Hinglish/extra keywords
2	Baseline	llm.py, baseline.py runnable, real token usage
3	Eval set	questions.txt (15) and expected.md
4	Brew Buddy v2	retrieval.py, brewbuddy.py (BM25 + order-status skip + medical safety), optional caching/routing
5	Measurement	compare.py, results JSONs, table, cost formula
6	Next.js setup	/web init, Tailwind, shadcn, React Bits (verify commands in docs)
7	Part C data and DB	generate-orders.ts, extended tickets, load-db.ts with indexes
8	Part C API and UI	Search, tickets with editable reply, flags, TODAY config
9	Part A	Template, 2 product JSONs, offer config and banner logic, 375 px check
10	Docs and polish	AI_NOTES.md, README, Dubai paragraph, safe-release note, video checklist

(If I run short on time, I will tell you to cut Phase 9 and keep everything else.)

Now start with Phase 0 only. Give me the complete folder tree and full contents of AGENTS.md, .gitignore, .env.example and requirements.txt, plus a verification checklist. Then wait for me to say "next".