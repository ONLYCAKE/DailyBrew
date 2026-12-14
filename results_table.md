# Daily Brew — Baseline vs Optimized Results

| Version | Avg input tokens | Avg output tokens | Est. cost per 1,000 questions (Rs) | Avg latency (s) | Good answers (out of 15) |
|---|---:|---:|---:|---:|---:|
| Baseline | 972.3 | 35.5 | 32.33 | 1.920 | 15 / 15 |
| Mine | 168.8 | 24.6 | 9.53 | 1.891 | 14 / 15 |

## Methodology

- Both versions used the same 15 questions from `eval/questions.txt`.
- Both used the same Gemini model (`gemini-3.5-flash-lite`) and core safety rules.
- Baseline sends the entire `kb/` directory on every question.
- Optimized (`Mine`) uses BM25 top-3 retrieval, mandatory `kb-003` inclusion for medical queries, and an order-status shortcut that skips Gemini.
- Token and latency averages include all 15 questions; intentionally skipped LLM calls count as `0` tokens.

## Pricing assumptions

- **Gemini model:** `gemini-3.5-flash-lite`
- **Input price:** $0.30 per 1M tokens
- **Output price:** $2.50 per 1M tokens
- **Pricing source:** https://ai.google.dev/gemini-api/docs/pricing
- **Pricing checked:** 2026-12-14
- **USD-to-INR rate:** 85.00 (Configured USD_TO_INR env var (fallback: 85.0 INR/USD reference), 2026-12-14)

## Cost formula

```text
cost_per_question_USD = (avg_input_tokens * 0.3 + avg_output_tokens * 2.5) / 1,000,000
cost_per_1000_questions_INR = cost_per_question_USD * 1000 * 85.0
```

## Observations

- **Input-token reduction:** 82.6%
- **Output-token difference:** 30.6%
- **Estimated cost reduction:** 70.5%
- **Skipped LLM calls:** 3 out of 15

## Quality regressions

- Q2: How long does the cold brew last after opening? — Optimized answer mentioned 7 days but omitted 2–6°C refrigeration.
