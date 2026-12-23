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
  const threads = posts.map((post) => Object.assign(post, { replies: [] as Thread[] }));
  const byId = new Map(threads.map((thread) => [thread.id, thread]));
  return threads.filter((thread) => {
    const parent = thread.replyTo === null ? undefined : byId.get(thread.replyTo);
    parent?.replies.push(thread);
    return !parent;
  });
}
