A forum stores its posts in one flat list, and each reply knows which post it answers. Implement `buildThreads`, which puts the replies inside the posts, so that the page can show whole conversations.

- **Input:** `posts`, each with an `id`, a `text`, and `replyTo`, which is the id of the post that it answers, or `null` if it starts a conversation. A reply can come before the post that it answers.
- **Output:** the posts that start a conversation, each with a list of its `replies`. Every reply has a list of its own `replies` as well, even if it's empty.
- Posts keep their order from the input, at every level.
- If a reply answers a post that isn't in the list, because that one was deleted, it goes to the top level.
- Don't change the posts that you're given.

```ts
buildThreads([
  { id: 'a', replyTo: null, text: 'Which tent should I buy?' },
  { id: 'b', replyTo: 'a', text: 'How cold will it get?' },
]);
// replyTo and text are left out here, and they're still there in the result:
// [{ id: 'a', replies: [{ id: 'b', replies: [] }] }]
```

**Constraints:** There are up to 20,000 posts, and your solution has half a second for a list of that length. Every id is different, and replies never go around in a circle.
