export interface Post {
  id: string;
  /** The post this one answers, or null if it starts a conversation. */
  replyTo: string | null;
  text: string;
}

export interface Thread extends Post {
  replies: Thread[];
}

export function buildThreads(posts: readonly Post[]): Thread[] {
  const ids = new Set(posts.map(({ id }) => id));
  const withReplies = (post: Post): Thread => ({
    ...post,
    replies: posts.filter(({ replyTo }) => replyTo === post.id).map(withReplies),
  });
  return posts.filter(({ replyTo }) => replyTo === null || !ids.has(replyTo)).map(withReplies);
}
