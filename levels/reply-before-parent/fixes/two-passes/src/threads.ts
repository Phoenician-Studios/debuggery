export interface Comment {
  id: string;
  parentId: string | null;
  body: string;
}

export interface ThreadNode extends Comment {
  replies: ThreadNode[];
}

/**
 * Turns the flat list from the comments API into threads: top-level comments
 * with their replies nested under them, in the order the API sent them.
 */
export function buildThreads(comments: Comment[]): ThreadNode[] {
  const byId = new Map<string, ThreadNode>();
  for (const comment of comments) {
    byId.set(comment.id, { ...comment, replies: [] });
  }
  const threads: ThreadNode[] = [];
  for (const comment of comments) {
    const node = byId.get(comment.id) as ThreadNode;
    if (comment.parentId === null) {
      threads.push(node);
    } else {
      byId.get(comment.parentId)?.replies.push(node);
    }
  }
  return threads;
}
