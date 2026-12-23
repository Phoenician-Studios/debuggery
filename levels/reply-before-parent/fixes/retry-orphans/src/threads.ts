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
  const threads: ThreadNode[] = [];
  const waiting: ThreadNode[] = [];
  for (const comment of comments) {
    const node: ThreadNode = { ...comment, replies: [] };
    if (comment.parentId === null) {
      byId.set(comment.id, node);
      threads.push(node);
    } else {
      const parent = byId.get(comment.parentId);
      if (parent) {
        byId.set(comment.id, node);
        parent.replies.push(node);
      } else {
        waiting.push(node);
      }
    }
  }
  // Replies that came before their parent get a second try now that every
  // comment has been seen.
  for (const node of waiting) {
    const parent = byId.get(node.parentId as string);
    if (parent) {
      byId.set(node.id, node);
      parent.replies.push(node);
    }
  }
  return threads;
}
