import glob
import json
import time
from pathlib import Path

from llm import call_llm

SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew
coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you
are not sure and offer to connect the customer to the support team.
Never give medical advice.
KNOWLEDGE BASE:
{kb}
"""


def load_full_kb(kb_dir: str = "kb") -> str:
    """Load and concatenate all files in kb/ sorted by filename."""
    files = sorted(glob.glob(f"{kb_dir}/*"))
    parts = []
    for file_path in files:
        path = Path(file_path)
        if path.is_file():
            parts.append(path.read_text(encoding="utf-8"))
    return "\n\n".join(parts)


def answer(question: str) -> dict:
    """Answer a customer question using the full unoptimized knowledge base."""
    kb_text = load_full_kb()
    system = SYSTEM_PROMPT.format(kb=kb_text)

    start = time.perf_counter()
    answer_text, input_tokens, output_tokens = call_llm(system, question)
    latency = round(time.perf_counter() - start, 3)

    return {
        "question": question,
        "answer": answer_text,
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "latency_s": latency,
    }


def main() -> None:
    questions_path = Path("eval/questions.txt")
    if not questions_path.exists():
        raise FileNotFoundError(
            "eval/questions.txt not found. It will be created in Phase 3."
        )

    questions = [
        line.strip()
        for line in questions_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]

    results = [answer(q) for q in questions]
    Path("results_baseline.json").write_text(
        json.dumps(results, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"Processed {len(results)} questions. Saved to results_baseline.json.")


if __name__ == "__main__":
    main()
