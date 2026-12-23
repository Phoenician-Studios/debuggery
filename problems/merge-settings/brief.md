A note-taking app has default settings, and people can upload a JSON file with only the ones they want to change. Write `mergeSettings`, which returns the defaults with those changes applied.

- Settings can be grouped, and groups can hold other groups. Changing one setting in a group keeps the others.
- Anything that isn't a group replaces the old value completely. That includes lists and `null`.
- Return a new object. Neither input may change, now or when someone edits the result later.
- The file comes from outside, so it can hold any key JSON allows. It must not be able to sneak in a setting through `__proto__`.

```ts
mergeSettings(
  { theme: 'light', editor: { fontSize: 14, wrap: true } },
  { editor: { fontSize: 18 } },
);
// { theme: 'light', editor: { fontSize: 18, wrap: true } }
```
