import os
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError

load_dotenv()

DEFAULT_MODEL = "gemini-3.5-flash-lite"


def call_llm(system: str, user: str) -> tuple[str, int, int]:
    """Call Google Gemini with system and user prompts.

    Returns (answer_text, input_tokens, output_tokens) using actual
    usage_metadata from the API response:
      - input_tokens: response.usage_metadata.prompt_token_count
      - output_tokens: response.usage_metadata.candidates_token_count
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError(
            "GEMINI_API_KEY is missing. Set it in your .env file before running."
        )

    model = os.getenv("LLM_MODEL", "").strip() or DEFAULT_MODEL

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=model,
            contents=user,
            config=types.GenerateContentConfig(
                system_instruction=system,
            ),
        )
    except APIError as exc:
        raise RuntimeError(
            f"Gemini API error (code={exc.code}): {exc.message}"
        ) from exc
    except Exception as exc:
        raise RuntimeError(f"Failed to call Gemini API: {type(exc).__name__}") from exc

    answer_text = (response.text or "").strip()
    if not answer_text:
        raise RuntimeError("Gemini API returned an empty response.")

    usage = getattr(response, "usage_metadata", None)
    if usage is None:
        raise RuntimeError(
            "Gemini API response did not include usage_metadata; token counts unavailable."
        )

    input_tokens = getattr(usage, "prompt_token_count", None)
    output_tokens = getattr(usage, "candidates_token_count", None)
    if input_tokens is None or output_tokens is None:
        raise RuntimeError(
            "Gemini API usage_metadata is missing prompt_token_count or candidates_token_count."
        )

    return answer_text, int(input_tokens), int(output_tokens)
