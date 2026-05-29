# session_utils.py — v1.0 — Session ID normalization for Wordly API
# Shared utility for all wordly-lab tools
# Rule: ALWAYS normalize session ID to ABCD-1234 before passing to any Wordly endpoint

import re


def normalize_session_id(raw: str) -> str | None:
    """
    Normalize user input to Wordly session ID format: ABCD-1234
    (4 uppercase alpha, dash, 4 numeric)

    Accepts:
      - ABCD-1234  (already correct)
      - abcd-1234  (lowercase)
      - ABCD1234   (missing dash)
      - abcd1234   (lowercase, missing dash)

    Returns normalized string or None if input cannot be normalized.
    """
    if not raw:
        return None

    cleaned = raw.strip().upper().replace(' ', '')

    # Already correct format
    if re.match(r'^[A-Z]{4}-\d{4}$', cleaned):
        return cleaned

    # Missing dash — try to insert it
    no_dash = cleaned.replace('-', '')
    if re.match(r'^[A-Z]{4}\d{4}$', no_dash):
        return f"{no_dash[:4]}-{no_dash[4:]}"

    return None


def validate_session_id(raw: str) -> tuple[str | None, str | None]:
    """
    Returns (normalized_id, error_message).
    If valid: (normalized_id, None)
    If invalid: (None, error_message)
    """
    result = normalize_session_id(raw)
    if result:
        return result, None
    return None, f'Invalid session ID: "{raw}". Expected format: ABCD-1234'
