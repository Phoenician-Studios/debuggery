A dictionary works too, because it keeps its keys in the order they were added. `first.setdefault(key, contact)` only stores a contact whose key is new, and `list(first.values())` is the result.
