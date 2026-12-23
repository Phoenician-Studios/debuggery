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
  for (const comment of comments) {
    const node: ThreadNode = { ...comment, replies: [] };
    byId.set(comment.id, node);
    if (comment.parentId === null) {
      threads.push(node);
    } else {
      const parent = byId.get(comment.parentId); // @fault
      // @probe parent "parent found for this reply": { reply: comment.id, parentId: comment.parentId, found: parent !== undefined }
      parent?.replies.push(node);
    }
  }
  return threads;
}
