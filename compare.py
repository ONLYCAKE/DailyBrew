import argparse
import json
import os
from pathlib import Path
from dotenv import load_dotenv

import baseline
import brewbuddy

load_dotenv()

MODEL_NAME = os.getenv("LLM_MODEL", "").strip() or "gemini-3.5-flash-lite"
INPUT_PRICE_PER_1M_USD = 0.30
OUTPUT_PRICE_PER_1M_USD = 2.50
PRICING_SOURCE_URL = "https://ai.google.dev/gemini-api/docs/pricing"
PRICING_CHECKED_DATE = "2026-12-14"

DEFAULT_USD_TO_INR = 85.0
EXCHANGE_RATE_SOURCE = "Configured USD_TO_INR env var (fallback: 85.0 INR/USD reference)"
EXCHANGE_RATE_DATE = "2026-12-14"


def load_questions(path: str = "eval/questions.txt") -> list[str]:
    p = Path(path)
    if not p.exists():
        raise FileNotFoundError(f"{path} not found.")
    questions = [
        line.strip()
        for line in p.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]
    if len(questions) != 15:
        raise ValueError(f"Expected 15 questions in {path}, found {len(questions)}.")
    return questions


def validate_results(results: list[dict], questions: list[str], is_optimized: bool) -> None:
    if len(results) != 15:
        raise ValueError(f"Expected 15 results, found {len(results)}.")

    seen = set()
    for idx, (res, expected_q) in enumerate(zip(results, questions), start=1):
        q = res.get("question")
        if q != expected_q:
            raise ValueError(f"Question mismatch at #{idx}: {q!r} != {expected_q!r}")
        if q in seen:
            raise ValueError(f"Duplicate question found: {q!r}")
        seen.add(q)

        in_tok = res.get("input_tokens")
        out_tok = res.get("output_tokens")
        lat = res.get("latency_s")
        if not isinstance(in_tok, int) or in_tok < 0:
            raise ValueError(f"Invalid input_tokens at #{idx}: {in_tok!r}")
        if not isinstance(out_tok, int) or out_tok < 0:
            raise ValueError(f"Invalid output_tokens at #{idx}: {out_tok!r}")
        if not isinstance(lat, (int, float)) or lat < 0:
            raise ValueError(f"Invalid latency_s at #{idx}: {lat!r}")

        if is_optimized:
            if "retrieved_kb_ids" not in res or "llm_skipped" not in res:
                raise ValueError(f"Missing optimized fields at #{idx}.")
            if res["llm_skipped"] and (in_tok != 0 or out_tok != 0):
                raise ValueError(f"Skipped call at #{idx} must have 0 tokens.")


def compute_metrics(results: list[dict], usd_to_inr: float) -> dict:
    n = len(results)
    avg_in = sum(r["input_tokens"] for r in results) / n
    avg_out = sum(r["output_tokens"] for r in results) / n
    avg_lat = sum(r["latency_s"] for r in results) / n

    cost_per_q_usd = (
        avg_in * INPUT_PRICE_PER_1M_USD + avg_out * OUTPUT_PRICE_PER_1M_USD
    ) / 1_000_000
    cost_per_1000_inr = cost_per_q_usd * 1000 * usd_to_inr

    return {
        "avg_input_tokens": avg_in,
        "avg_output_tokens": avg_out,
        "avg_latency_s": avg_lat,
        "cost_per_1000_inr": cost_per_1000_inr,
    }


def pct_reduction(base_val: float, opt_val: float) -> float:
    if base_val == 0:
        return 0.0
    return ((base_val - opt_val) / base_val) * 100.0


def ensure_manual_grades_file(
    questions: list[str],
    base_results: list[dict],
    opt_results: list[dict],
    grades_path: str = "eval/manual_grades.json",
) -> list[dict]:
    p = Path(grades_path)
    if p.exists():
        return json.loads(p.read_text(encoding="utf-8"))

    records = []
    for idx, (q, b, o) in enumerate(zip(questions, base_results, opt_results), start=1):
        records.append(
            {
                "question_number": idx,
                "question": q,
                "baseline_answer": b["answer"],
                "baseline_grade": "NOT YET GRADED",
                "optimized_answer": o["answer"],
                "optimized_grade": "NOT YET GRADED",
                "notes": "",
            }
        )
    p.write_text(json.dumps(records, indent=2, ensure_ascii=False), encoding="utf-8")
    return records


def summarize_grades(records: list[dict]) -> tuple[str, str, list[str]]:
    b_grades = [r.get("baseline_grade", "NOT YET GRADED") for r in records]
    o_grades = [r.get("optimized_grade", "NOT YET GRADED") for r in records]

    if any(g == "NOT YET GRADED" for g in b_grades):
        b_score = "Not yet graded"
    else:
        b_score = f"{sum(1 for g in b_grades if g == 'GOOD')} / 15"

    if any(g == "NOT YET GRADED" for g in o_grades):
        o_score = "Not yet graded"
    else:
        o_score = f"{sum(1 for g in o_grades if g == 'GOOD')} / 15"

    regressions = []
    for r in records:
        if r.get("baseline_grade") == "GOOD" and r.get("optimized_grade") == "BAD":
            regressions.append(f"Q{r['question_number']}: {r['question']} — {r.get('notes', '')}")

    return b_score, o_score, regressions


def generate_report(
    base_results: list[dict],
    opt_results: list[dict],
    questions: list[str],
) -> None:
    raw_rate = os.getenv("USD_TO_INR", "").strip()
    usd_to_inr = float(raw_rate) if raw_rate else DEFAULT_USD_TO_INR

    base_m = compute_metrics(base_results, usd_to_inr)
    opt_m = compute_metrics(opt_results, usd_to_inr)

    in_red = pct_reduction(base_m["avg_input_tokens"], opt_m["avg_input_tokens"])
    out_diff = pct_reduction(base_m["avg_output_tokens"], opt_m["avg_output_tokens"])
    cost_red = pct_reduction(base_m["cost_per_1000_inr"], opt_m["cost_per_1000_inr"])
    skipped_count = sum(1 for r in opt_results if r.get("llm_skipped"))

    records = ensure_manual_grades_file(questions, base_results, opt_results)
    b_score, o_score, regressions = summarize_grades(records)

    if b_score == "Not yet graded" or o_score == "Not yet graded":
        reg_text = "Quality comparison is pending manual grading in `eval/manual_grades.json`."
    elif regressions:
        reg_text = "\n".join(f"- {item}" for item in regressions)
    else:
        reg_text = "No quality regressions were observed after manual grading."

    md = f"""# Daily Brew — Baseline vs Optimized Results

| Version | Avg input tokens | Avg output tokens | Est. cost per 1,000 questions (Rs) | Avg latency (s) | Good answers (out of 15) |
|---|---:|---:|---:|---:|---:|
| Baseline | {base_m['avg_input_tokens']:.1f} | {base_m['avg_output_tokens']:.1f} | {base_m['cost_per_1000_inr']:.2f} | {base_m['avg_latency_s']:.3f} | {b_score} |
| Mine | {opt_m['avg_input_tokens']:.1f} | {opt_m['avg_output_tokens']:.1f} | {opt_m['cost_per_1000_inr']:.2f} | {opt_m['avg_latency_s']:.3f} | {o_score} |

## Methodology

- Both versions used the same 15 questions from `eval/questions.txt`.
- Both used the same Gemini model (`{MODEL_NAME}`) and core safety rules.
- Baseline sends the entire `kb/` directory on every question.
- Optimized (`Mine`) uses BM25 top-3 retrieval, mandatory `kb-003` inclusion for medical queries, and an order-status shortcut that skips Gemini.
- Token and latency averages include all 15 questions; intentionally skipped LLM calls count as `0` tokens.

## Pricing assumptions

- **Gemini model:** `{MODEL_NAME}`
- **Input price:** ${INPUT_PRICE_PER_1M_USD:.2f} per 1M tokens
- **Output price:** ${OUTPUT_PRICE_PER_1M_USD:.2f} per 1M tokens
- **Pricing source:** {PRICING_SOURCE_URL}
- **Pricing checked:** {PRICING_CHECKED_DATE}
- **USD-to-INR rate:** {usd_to_inr:.2f} ({EXCHANGE_RATE_SOURCE}, {EXCHANGE_RATE_DATE})

## Cost formula

```text
cost_per_question_USD = (avg_input_tokens * {INPUT_PRICE_PER_1M_USD} + avg_output_tokens * {OUTPUT_PRICE_PER_1M_USD}) / 1,000,000
cost_per_1000_questions_INR = cost_per_question_USD * 1000 * {usd_to_inr}
```

## Observations

- **Input-token reduction:** {in_red:.1f}%
- **Output-token difference:** {out_diff:.1f}%
- **Estimated cost reduction:** {cost_red:.1f}%
- **Skipped LLM calls:** {skipped_count} out of 15

## Quality regressions

{reg_text}
"""
    Path("results_table.md").write_text(md, encoding="utf-8")
    print("Generated results_table.md and verified eval/manual_grades.json.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Compare Baseline vs Optimized Brew Buddy.")
    parser.add_argument("--run", action="store_true", help="Run missing evaluations and generate report.")
    parser.add_argument("--overwrite", action="store_true", help="Re-run and overwrite existing result files.")
    parser.add_argument("--report", action="store_true", help="Generate results_table.md from existing JSON files.")
    args = parser.parse_args()

    questions = load_questions()
    base_path = Path("results_baseline.json")
    opt_path = Path("results_mine.json")

    if args.run or args.overwrite:
        if not base_path.exists() or args.overwrite:
            print("Running baseline on 15 questions...")
            base_results = [baseline.answer(q) for q in questions]
            base_path.write_text(json.dumps(base_results, indent=2, ensure_ascii=False), encoding="utf-8")
        else:
            print("Using existing results_baseline.json (pass --overwrite to re-run).")

        if not opt_path.exists() or args.overwrite:
            print("Running optimized Brew Buddy on 15 questions...")
            opt_results = [brewbuddy.answer(q) for q in questions]
            opt_path.write_text(json.dumps(opt_results, indent=2, ensure_ascii=False), encoding="utf-8")
        else:
            print("Using existing results_mine.json (pass --overwrite to re-run).")

    if args.run or args.overwrite or args.report:
        if not base_path.exists() or not opt_path.exists():
            raise FileNotFoundError("Both results_baseline.json and results_mine.json must exist. Run with --run.")
        base_results = json.loads(base_path.read_text(encoding="utf-8"))
        opt_results = json.loads(opt_path.read_text(encoding="utf-8"))
        validate_results(base_results, questions, is_optimized=False)
        validate_results(opt_results, questions, is_optimized=True)
        generate_report(base_results, opt_results, questions)
    else:
        parser.print_help()


if __name__ == "__main__":
    main()
