"""Copied beside a Level's code while it is recorded.

Each @probe marker becomes a call to hit, which adds one line to DEBUGGERY_PROBE_FILE.
"""

import json
import os

_step = 0


def hit(probe_id, read):
    """Records what read() returns. An error in it must not change what the Level does."""
    global _step
    try:
        value = repr(read())
    except Exception as error:
        value = f"threw {type(error).__name__}: {error}"
    _step += 1
    path = os.environ.get("DEBUGGERY_PROBE_FILE")
    if path:
        with open(path, "a", encoding="utf-8") as file:
            file.write(json.dumps({"id": probe_id, "step": _step, "value": value}) + "\n")
