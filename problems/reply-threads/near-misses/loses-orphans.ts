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
  const repliesTo = (id: string | null): Thread[] =>
    posts
      .filter((post) => post.replyTo === id)
      .map((post) => ({ ...post, replies: repliesTo(post.id) }));
  return repliesTo(null);
}
