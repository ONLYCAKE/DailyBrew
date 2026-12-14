import json
import sys
from brewbuddy import answer


def main() -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8")
    try:
        raw = sys.stdin.read()
        if not raw.strip():
            print("Empty stdin payload.", file=sys.stderr)
            sys.exit(1)

        payload = json.loads(raw)
        message = payload.get("message") if isinstance(payload, dict) else None
        if not isinstance(message, str) or not message.strip():
            print("Invalid or empty 'message' field.", file=sys.stderr)
            sys.exit(1)

        result = answer(message.strip())
        sys.stdout.write(json.dumps(result, ensure_ascii=False))
        sys.stdout.flush()
    except Exception as exc:
        print(f"chat.py error: {type(exc).__name__}: {exc}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
