A forum stores its posts in one flat list, where each reply knows which post it answers. To show a conversation, the page needs them nested. Write `buildThreads`, which returns the top-level posts, each with its `replies`, and those with theirs.

- Keep posts in the order they're listed, at every level.
- A reply can be listed before the post it answers.
- If the post it answers has been deleted, show the reply at the top level.
- Leave the posts you were given as they are.

```ts
buildThreads([
  { id: 'a', replyTo: null, text: 'Which tent should I buy?' },
  { id: 'b', replyTo: 'a', text: 'How cold will it get?' },
]);
// [{ id: 'a', ..., replies: [{ id: 'b', ..., replies: [] }] }]
```

You can assume that replies never go round in a circle.
