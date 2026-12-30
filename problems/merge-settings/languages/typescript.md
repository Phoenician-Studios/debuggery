`structuredClone` creates a deep copy, while the spread syntax `{ ...defaults }` creates a shallow one. `typeof` returns `'object'` for groups, lists and `null`, so the check for a group has to exclude the last two.

The solution skips the key `__proto__`. Assigning to `merged['__proto__']` doesn't add a setting. It replaces the prototype of the object, which then inherits whatever the uploaded file contains. If a merge also follows this key into the existing prototype, it can change `Object.prototype`, which nearly all objects share. This attack is called **prototype pollution**, and several widely used libraries have had this vulnerability.

If the copy has no group for a key, the new group is merged into an empty one, and not simply copied. It could contain `__proto__` as well, and the merge leaves that key out on every level.
