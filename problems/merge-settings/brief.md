A note-taking app has default settings, and people can upload a JSON file with only the ones that they want to change. Implement `mergeSettings`, which returns the defaults with those changes.

- **Input:** `defaults` and `changes`, two objects. A setting can be a group, which is an object with settings of its own, and groups can contain other groups.
- **Output:** a new object with all settings. If a group is in both, the settings that `changes` doesn't mention stay as they are.
- Anything that isn't a group replaces the old value completely, including a list and `null`.
- Don't change the inputs, and don't share any objects or lists between them and the result.
- The uploaded file can contain any key, including `__proto__`. Ignore that one in every group, because it could change what an object inherits.

```ts
mergeSettings(
  { theme: 'light', editor: { fontSize: 14, wrap: true } },
  { editor: { fontSize: 18 } },
);
// { theme: 'light', editor: { fontSize: 18, wrap: true } }
```

Only `fontSize` changes. `wrap` is in the same group and keeps its value.

**Constraints:** Both objects only contain what JSON allows, and groups are nested up to 100 levels deep.
