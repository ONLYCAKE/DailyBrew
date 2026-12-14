# 5-Minute Video Demonstration Checklist

| Time | Demonstration | What to Show & Say |
|---|---|---|
| **0:00–0:20** | Intro & Overview | Show repo root & `http://localhost:3000`. Explain Daily Brew (fictional D2C coffee brand) and Parts B, C, and A. |
| **0:20–2:50** | Part B: Brew Buddy | Show `baseline.py` vs `brewbuddy.py` + `retrieval.py` + `kb_keywords.json`. Run `python -m unittest test_brewbuddy.py -v` and show `results_table.md` (BM25 top-3, Hinglish, medical `kb-003` safety, order-status shortcut). |
| **2:50–3:50** | Part C: Support Dashboard | Open `http://localhost:3000/support`. Search `9876500011` and `DB10231`, show newest-first orders, open tickets, editable suggested reply + Copy, and delayed-shipment / multi-ticket flags (`?today=2026-12-14`). |
| **3:50–4:30** | Part A: Product Pages | Open `/products/classic-cold-brew` and `/products/hazelnut-cold-brew` at `375px` mobile width. Toggle `?today=2026-12-09` (hidden) vs `?today=2026-12-14` (visible) and `/products/unknown` (404). |
| **4:30–5:00** | AI Mistake & Conclusion | Briefly explain one real AI mistake from `AI_NOTES.md` (e.g., Next.js 16 `cacheComponents` or `gemini-2.5-flash` 404) and wrap up. |
