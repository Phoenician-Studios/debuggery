import type { CommentKind } from '../catalog/reviewRecording.ts';
import { isSameLine, type LineRef } from '../line-hunt/line.ts';

export type Decision = 'approve' | 'request-changes';

export interface PlayerComment {
  /** A line of a file's diff, counted from the top of that diff. */
  line: LineRef;
  kind: CommentKind;
  /** What the player would write. It's for their own use, and may be empty. */
  note: string;
}

/** The player's review. It's a draft until there's a decision, and then it's sent. */
export interface Draft {
  comments: readonly PlayerComment[];
  decision: Decision | null;
  /** Practice shows the same answers without a score. */
  isScored: boolean;
}

export function newDraft(isScored: boolean): Draft {
  return { comments: [], decision: null, isScored };
}

export function hasStarted({ comments, decision }: Draft): boolean {
  return comments.length > 0 || decision !== null;
}

/** Adds a comment. A second one of the same kind on the same line replaces the first. */
export function withComment(draft: Draft, comment: PlayerComment): Draft {
  if (draft.decision) return draft;
  return { ...draft, comments: [...without(draft, comment), comment] };
}

export function withoutComment(draft: Draft, comment: PlayerComment): Draft {
  return draft.decision ? draft : { ...draft, comments: without(draft, comment) };
}

/** Changes can only be requested with a comment that says which, as on GitHub. */
export function canDecide({ comments }: Draft, decision: Decision): boolean {
  return decision === 'approve' || comments.length > 0;
}

export function withDecision(draft: Draft, decision: Decision): Draft {
  return draft.decision || !canDecide(draft, decision) ? draft : { ...draft, decision };
}

function without({ comments }: Draft, { line, kind }: PlayerComment): PlayerComment[] {
  return comments.filter((each) => each.kind !== kind || !isSameLine(each.line, line));
}
