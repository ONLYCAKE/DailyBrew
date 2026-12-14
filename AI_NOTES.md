# AI_NOTES.md — Daily Brew

## A. Real AI Mistakes Caught and Fixed

### 1. Unfair Baseline Setup (`keywords` Inside `kb/`)
- **What the AI suggested:** In the initial PRD, Claude placed a `keywords` field inside `kb/` Markdown files.
- **Why it was incorrect:** `baseline.py` reads every file in `kb/` and sends the entire content to the LLM. Adding keywords inside `kb/` would have inflated the baseline's input tokens and distorted the comparison.
- **How it was discovered:** Caught when I asked Claude to honestly verify the PRD against the assignment PDF.
- **How it was fixed:** Moved all retrieval keywords to a separate `kb_keywords.json` file at the repository root, outside `kb/`.
- **What I learned:** Always check how shared data files affect both the baseline and optimized paths so comparisons stay fair.

### 2. Altered Original KB Text & Wrong Folder Layout
- **What the AI suggested:** Claude's first PRD changed `2–6°C` to `2-6 C` (and en-dashes to hyphens) in the 5 supplied KB entries, and placed `kb/`, `eval/`, and `baseline.py` inside a `brew-buddy/` subfolder instead of the repo root.
- **Why it was incorrect:** The assignment requires the 5 original KB entries verbatim and expects `kb/`, `eval/`, and `baseline.py` at the repository root.
- **How it was discovered & fixed:** Caught during the same PRD-vs-PDF review; restored the exact characters and root-level paths before implementation.
- **What I learned:** Never let an AI paraphrase or reformat fixed specification text.

### 3. Deprecated Gemini Model Name (`gemini-2.5-flash`)
- **What the AI suggested:** `llm.py` and `.env` initially defaulted `LLM_MODEL` to `gemini-2.5-flash`.
- **Why it was incorrect:** Google's Gemini API rejected `gemini-2.5-flash` for new users with `404 NOT_FOUND` (`models/gemini-2.5-flash is no longer available to new users; use models/gemini-3.5-flash-lite`).
- **How it was discovered & fixed:** Caught by running the Phase 2 smoke test (`RuntimeError: Gemini API error (code=404)`). Updated `DEFAULT_MODEL` in `llm.py` and `LLM_MODEL` in `.env` to `gemini-3.5-flash-lite`, after which all 3 smoke-test questions succeeded.
- **What I learned:** Always verify model availability against the live provider API rather than relying on model names from memory.

### 4. Incompatible `Accordion` Props in `ProductFaq.tsx`
- **What the AI suggested:** `ProductFaq.tsx` passed `type="single" collapsible` to `<Accordion>` (the older Radix UI API).
- **Why it was incorrect:** `shadcn@4.24.1` in this project uses `@base-ui/react`, whose `Accordion` does not accept `type` or `collapsible`.
- **How it was discovered & fixed:** `npm run typecheck` (`tsc --noEmit`) failed with `TS2322`. Removed `type="single"` and `collapsible`, and `typecheck` passed.
- **What I learned:** Inspect the generated `src/components/ui/` wrapper instead of assuming older component props.

### 5. Next.js 16 `cacheComponents` Prerender & Route Config Errors
- **What the AI suggested:** Added `export const dynamic = "force-dynamic"` and `export const runtime = "nodejs"` to `/api/*` and `/support`, and accessed `new Date()` / `params` without `<Suspense>`.
- **Why it was incorrect:** Next.js `16.5.1` enables `cacheComponents` by default, which forbids `dynamic`/`runtime` route segment configs and requires runtime data (`new Date()`, `connection()`, `params`) to be inside `<Suspense>`.
- **How it was discovered & fixed:** `npm run build` failed with `blocking-prerender-current-time` and `cacheComponents` config errors. Removed those segment configs and wrapped `SupportData` and `ProductContent` in `<Suspense>` with `await connection()`.
- **What I learned:** Run `npm run build` early when working with a new major framework version.

---

## B. Human Decisions Against AI Suggestions

1. **Next.js + shadcn/ui + Tailwind instead of Plain HTML/CSS/JS (Part A):** Claude initially suggested plain HTML/CSS/JS for Part A. I chose React/Next.js with `shadcn/ui` and Tailwind CSS so Parts A and C share one modern codebase and component library, accepting the trade-off of slightly more setup complexity.
2. **BM25 + SQLite instead of Vector DBs / Separate Backend:** Kept Part B local with `rank_bm25` + `kb_keywords.json` and Parts A/C in one Next.js app with `better-sqlite3`, avoiding extra infrastructure and embedding API costs.

---

## C. Lessons Learned

Directing AI coding tools effectively means treating every generated file as a draft until verified by real commands (`unittest`, `tsc --noEmit`, `next build`, and live API calls). Catching the PRD fair-comparison issues, Gemini 404, Base UI `Accordion` prop mismatch, and Next.js 16 `cacheComponents` build rules reinforced that running the full build and test suite after every phase is essential.
