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
  throw new Error('Not written yet');
}
