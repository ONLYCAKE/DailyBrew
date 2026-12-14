import json
import re
from pathlib import Path
from rank_bm25 import BM25Okapi


def tokenize(text: str) -> list[str]:
    """Lowercase, strip punctuation, and split into alphanumeric tokens."""
    cleaned = re.sub(r"[^\w\s]", " ", text.lower())
    return [tok for tok in cleaned.split() if tok]


def load_kb_entries(kb_dir: str = "kb") -> list[dict]:
    """Load and validate all Markdown KB entries from kb_dir, sorted by filename."""
    kb_path = Path(kb_dir)
    if not kb_path.exists():
        return []

    entries = []
    for file_path in sorted(kb_path.glob("*.md")):
        lines = file_path.read_text(encoding="utf-8").splitlines()
        data = {}
        for line in lines:
            if ":" in line:
                key, value = line.split(":", 1)
                data[key.strip()] = value.strip()

        if not all(k in data and data[k] for k in ("id", "topic", "text")):
            raise ValueError(f"KB file {file_path} is missing id, topic, or text.")

        entries.append(
            {
                "id": data["id"],
                "topic": data["topic"],
                "text": data["text"],
            }
        )
    return entries


def load_keywords(keywords_path: str = "kb_keywords.json") -> dict[str, list[str]]:
    """Load additional retrieval keywords from JSON."""
    path = Path(keywords_path)
    if not path.exists():
        return {}
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict):
        raise ValueError("kb_keywords.json must contain a JSON object.")
    return {
        str(k): [str(term) for term in v] if isinstance(v, list) else []
        for k, v in data.items()
    }


def get_kb_entry_by_id(kb_id: str, kb_dir: str = "kb") -> dict | None:
    """Return a single KB entry by its ID, or None if not found."""
    for entry in load_kb_entries(kb_dir):
        if entry["id"] == kb_id:
            return entry
    return None


def retrieve(
    question: str,
    top_k: int = 3,
    kb_dir: str = "kb",
    keywords_path: str = "kb_keywords.json",
) -> list[dict]:
    """Retrieve up to top_k relevant KB entries using BM25 over text + keywords."""
    entries = load_kb_entries(kb_dir)
    if not entries or top_k <= 0:
        return []

    keywords_map = load_keywords(keywords_path)
    corpus = []
    for entry in entries:
        extra_terms = " ".join(keywords_map.get(entry["id"], []))
        searchable_doc = f"{entry['text']} {extra_terms}".strip()
        corpus.append(tokenize(searchable_doc))

    query_tokens = tokenize(question)
    if not query_tokens:
        return []

    bm25 = BM25Okapi(corpus)
    scores = bm25.get_scores(query_tokens)

    scored_indices = sorted(
        range(len(entries)),
        key=lambda idx: scores[idx],
        reverse=True,
    )

    results = []
    for idx in scored_indices[:top_k]:
        if scores[idx] <= 0:
            continue
        results.append(entries[idx])

    return results
