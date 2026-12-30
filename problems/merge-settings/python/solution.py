import copy
from typing import Any

type Settings = dict[str, Any]


def merge_settings(defaults: Settings, changes: Settings) -> Settings:
    merged = copy.deepcopy(defaults)
    for key, change in changes.items():
        current = merged.get(key)
        if isinstance(current, dict) and isinstance(change, dict):
            merged[key] = merge_settings(current, change)
        else:
            merged[key] = copy.deepcopy(change)
    return merged
