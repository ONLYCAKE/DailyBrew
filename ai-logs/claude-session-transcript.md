# AI Session Log — Claude (claude.ai chat)

**Date:** 2026-12-14 (IST, roughly 14:11 to 20:44)
**Tool:** Claude (Sonnet 5.5), claude.ai chat (planning & review)
**Purpose:** Understand the assignment PDF, plan the build, produce `Daily-Brew-PRD.md`, and review Part B results.

---

### Turn 1: Understanding the PDF
- **Me:** Analyse this PDF properly, word for word. This is my assignment project for a company and I need to complete it. Understand the problem and all the requirements properly, make a list, and also tell me what we have to build and develop.
- **Claude (summary):** Broke the PDF into submission items, required repo files (`CLAUDE.md`/`AGENTS.md`, `/ai-logs`, `AI_NOTES.md`, `README.md`, `.env.example`), Part B (mandatory: KB, baseline, 15-question eval, cost-saving technique, results table, Dubai bonus), Part A (product page template + offer banner), Part C (order lookup tool), video, scoring criteria, and live round.

### Turn 2: Roadmap and ChatGPT Brief
- **Me:** First I need to understand the required tech stack, what we have to build, and in what flow, like a roadmap for solving the company's problem. I can't connect to any IDE because I don't have the Pro version of yours, so I need to give all this accurate information to ChatGPT and, from ChatGPT, make phase-by-phase prompts so that it creates the proper folders needed for submission and all the code.
- **Claude (summary):** Proposed Python + BM25 retrieval + skip-LLM for order status (Part B), a phase roadmap (0 to 9), a Part B flow diagram, and a master prompt to paste into ChatGPT.

### Turn 3: No Frontend Wanted
- **Me:** Yes, this is okay, great, but we don't have to make any UI, frontend or website template.
- **Claude (summary):** Switched Part C to a CLI (`argparse` + SQLite), removed web UI from the plan, and noted Part A is the only part with a frontend.

### Turn 4: Add Part A Too
- **Me:** I want to build Part A also.
- **Claude (summary):** Said both are allowed, warned about time (about 17–18 hours vs 12–15 estimate) and that Part B must come first. Proposed plain HTML/CSS/JS for Part A.

### Turn 5: Change Stack to React/Next.js
- **Me:** No, I want to use React and a proper interactive UI with NestJS or Next.js, shadcn, Tailwind CSS, React Bits and functions.
- **Claude (summary):** Recommended one Next.js app (Tailwind, shadcn, a few React Bits) for Parts A and C, SQLite via `better-sqlite3`, skip NestJS, keep Part B in Python. Said to verify shadcn/React Bits install commands in the official docs.

### Turn 6: PRD
- **Me:** Okay, so now make a proper PRD document that is long and detailed, with information for ChatGPT about what we should actually build.
- **Claude (summary):** Wrote `Daily-Brew-PRD.md` (scope, stack, repo layout, Part B/A/C specs, doc deliverables, risks, phases, ready-to-paste instructions for ChatGPT).

### Turn 7: Edit via Review Comment
- **Me (comment on "Rs 200" in the PRD):** `0`
- **Claude (summary):** Interpreted as "make the API spend limit Rs 0" and changed the PRD to free tiers only. Noted that rate limits can be a problem.

### Turn 8: Clarifying the Baseline vs Mine
- **Me:** So basically, we are developing the company's solution and also comparing the current baseline model with our built model, right? Does that mean we have to make 2 models, one already given and one that we have to build? Just correct me based on the PDF.
- **Claude (summary):** Corrected: no models are trained; it is two versions of the same assistant script calling the same LLM API. Comparison is by the results table.

### Turn 9: Asking for an Honest Requirements Check
- **Me:** So does it fully meet the assignment PDF's requirements or not? Don't assume, please tell me the truth.
- **Claude (summary):** Found 3 real problems in its own PRD: (1) a `keywords` field inside `kb/` would inflate baseline tokens unfairly, (2) the 5 given KB entries had been altered (`2-6 C` instead of `2–6°C`), (3) `kb/` and `baseline.py` were placed in a `brew-buddy/` subfolder instead of the repo root.

### Turn 10: Fix the Problems
- **Me:** Yes, fix all these problems.
- **Claude (summary):** Updated the PRD: keywords moved to `kb_keywords.json` outside `kb/`, given KB text restored exactly, `kb/` and `eval/` moved to the repo root, and added a fair-comparison note.

### Turn 11: Is a Chatbot Required?
- **Me:** Do we have to build a chatbot or not?
- **Claude (summary):** No. Brew Buddy is the starter script plus an improved version. No chat UI is required. Only Parts A and C have a UI.

### Turn 12: Re-read the PDF in Hinglish + Audit Prompt
- **Me:** Re-read the whole PDF and explain to me in Hinglish what I have to build, and create an audit prompt for all 6 Part B steps.
- **Claude (summary):** Re-read all 7 pages, explained in Hinglish what to build, and wrote the 6-step audit-and-complete prompt for an AI tool inside the project folder.

### Turn 13: My Results Files
- **Me:** Attached `results_mine.json` and `results_baseline.json`.
- **Claude (summary):** Computed averages (baseline ~972 input / 35.5 output tokens, mine ~169 / 26.2, ~83% fewer input tokens), noted free-tier latency noise, and flagged Q11 (`DB10231` asked for order number again), Q7 (lacked empathy), and Q1 (`"using our beans"`).

### Turn 14: Export Session Log & Mistakes for `AI_NOTES.md`
- **Me:** Export this session into `/ai-logs` and add the verified Claude mistakes and human decision to `AI_NOTES.md`.
- **Claude (summary):** Provided the condensed session log (Turns 1–14) and the list of real AI mistakes for `AI_NOTES.md`.
