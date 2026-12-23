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
  const byId = new Map<string, Thread>();
  const top: Thread[] = [];
  for (const post of posts) {
    const thread: Thread = { ...post, replies: [] };
    byId.set(post.id, thread);
    const parent = post.replyTo === null ? undefined : byId.get(post.replyTo);
    (parent ? parent.replies : top).push(thread);
  }
  return top;
}
