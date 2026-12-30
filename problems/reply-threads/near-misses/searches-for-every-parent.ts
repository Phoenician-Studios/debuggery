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
  const threads = posts.map((post): Thread => ({ ...post, replies: [] }));
  const topLevel: Thread[] = [];
  for (const thread of threads) {
    const parent = threads.find(({ id }) => id === thread.replyTo);
    (parent?.replies ?? topLevel).push(thread);
  }
  return topLevel;
}
