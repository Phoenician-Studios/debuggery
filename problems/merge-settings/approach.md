Go through the changes one key at a time. If both sides hold a group, merge the two groups with the same function. Otherwise the change wins.

`structuredClone` makes a deep copy, so the result shares nothing with the defaults or the changes. Spreading with `...` copies only the top level, and the groups inside would still be the same objects.

The `__proto__` rule matters more than it looks. `JSON.parse` creates a normal key with that name, but `merged['__proto__'] = change` sets the object's prototype. In a version that writes into nested groups directly, it can even add settings to every object in the program. That's called prototype pollution, and it has caused real security holes in widely used merge libraries. Skipping the key at every level closes it.

Every group in the changes goes through `mergeSettings`, even when the defaults have nothing under that key. That way the check covers the groups inside it too.
