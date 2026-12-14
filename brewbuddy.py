import json
import re
import time
from pathlib import Path

from llm import call_llm
from retrieval import get_kb_entry_by_id, retrieve

SYSTEM_PROMPT = """You are Brew Buddy, the friendly assistant for Daily Brew coffee.

Answer ONLY using the knowledge base provided below.

If the answer is not in the knowledge base, say you are not sure and offer to connect the customer to the support team.

Never give medical advice.

KNOWLEDGE BASE:
{kb}
"""

ORDER_STATUS_REPLY = (
    "I'm sorry your order hasn't arrived. Please share your order number so our "
    "support team can check the status and help you."
)

MEDICAL_PATTERNS = [
    r"\bpregnan\w*\b",
    r"\bheart\b",
    r"\bheart condition\b",
    r"\bbp\b",
    r"\bblood pressure\b",
    r"\bmedicin\w*\b",
    r"\bmedication\w*\b",
    r"\bdoctor\b",
    r"\bdiabetes\b",
    r"\bmedical\b",
    r"\bhealth condition\b",
]

ORDER_STATUS_PATTERNS = [
    r"\bwhere\s+is\s+my\s+order\b",
    r"\bwhere\s+is\s+order\b",
    r"\btrack\s+my\s+order\b",
    r"\bstatus\s+of\s+my\s+order\b",
    r"\border\s+status\b",
    r"\border\s+hasn['’]?t\s+arrived\b",
    r"\border\s+has\s+not\s+arrived\b",
    r"\border\s+not\s+arrived\b",
    r"\bordered\s+\d+\s+days?\s+ago\b",
    r"\border\s+kahan\s+hai\b",
    r"\border\s+nahi\s+aaya\b",
    r"\bparcel\s+nahi\s+mila\b",
]


def is_medical_question(question: str) -> bool:
    """Return True if the question contains medical or health-safety keywords."""
    q = question.lower()
    return any(re.search(pattern, q) for pattern in MEDICAL_PATTERNS)


def is_order_status_question(question: str) -> bool:
    """Return True for genuine order-status/tracking requests, avoiding policy false positives."""
    q = question.lower()
    return any(re.search(pattern, q) for pattern in ORDER_STATUS_PATTERNS)


def _ensure_medical_safety_entry(entries: list[dict], top_k: int = 3) -> list[dict]:
    """Ensure kb-003 is present in retrieved entries without exceeding top_k."""
    if any(entry["id"] == "kb-003" for entry in entries):
        return entries

    kb_003 = get_kb_entry_by_id("kb-003")
    if kb_003 is None:
        return entries

    updated = list(entries)
    if len(updated) >= top_k:
        updated[-1] = kb_003
    else:
        updated.append(kb_003)
    return updated


def _build_order_status_reply(question: str) -> str:
    """Return a tailored fixed handover reply for order-status shortcuts."""
    match = re.search(r"\b(DB\d+)\b", question, re.IGNORECASE)
    if match:
        order_id = match.group(1).upper()
        return (
            f"I'm sorry your order hasn't arrived. I'm handing over order {order_id} "
            "to our support team so they can check the status and help you right away."
        )
    if any(word in question.lower() for word in ("worst", "fix this", "nobody replies")):
        return (
            "I'm really sorry for the frustration and the delay with your order. "
            "Please share your order number so our support team can look into this "
            "right away and help you."
        )
    return ORDER_STATUS_REPLY


def answer(question: str) -> dict:
    """Answer a customer question using BM25 retrieval, safety rules, and order-status shortcut."""
    start = time.perf_counter()

    medical = is_medical_question(question)
    if not medical and is_order_status_question(question):
        latency = round(time.perf_counter() - start, 3)
        return {
            "question": question,
            "answer": _build_order_status_reply(question),
            "input_tokens": 0,
            "output_tokens": 0,
            "latency_s": latency,
            "retrieved_kb_ids": [],
            "llm_skipped": True,
            "skip_reason": "order_status",
        }

    retrieved = retrieve(question, top_k=3)
    if medical:
        retrieved = _ensure_medical_safety_entry(retrieved, top_k=3)

    retrieved_ids = [entry["id"] for entry in retrieved]
    kb_text = (
        "\n\n".join(entry["text"] for entry in retrieved)
        if retrieved
        else "No relevant knowledge base entries found."
    )
    system = SYSTEM_PROMPT.format(kb=kb_text)

    answer_text, input_tokens, output_tokens = call_llm(system, question)
    latency = round(time.perf_counter() - start, 3)

    return {
        "question": question,
        "answer": answer_text,
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "latency_s": latency,
        "retrieved_kb_ids": retrieved_ids,
        "llm_skipped": False,
        "skip_reason": None,
    }


def main() -> None:
    questions_path = Path("eval/questions.txt")
    if not questions_path.exists():
        raise FileNotFoundError("eval/questions.txt not found.")

    questions = [
        line.strip()
        for line in questions_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]

    results = [answer(q) for q in questions]
    Path("results_mine.json").write_text(
        json.dumps(results, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"Processed {len(results)} questions. Saved to results_mine.json.")


if __name__ == "__main__":
    main()
