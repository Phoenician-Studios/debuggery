import { expect, it } from 'vitest';
import { newDraft, withComment, withDecision, withoutComment } from './draft.ts';

const emptyDraft = newDraft(false);
const comment = { line: { file: 'a.ts', line: 1 }, kind: 'security', note: 'Hm' } as const;

it('keeps one comment of each kind on a line', () => {
  const once = withComment(emptyDraft, comment);
  expect(withComment(once, { ...comment, note: 'Better' }).comments).toEqual([
    { ...comment, note: 'Better' },
  ]);
  expect(withComment(once, { ...comment, kind: 'taste' }).comments).toHaveLength(2);
  expect(withoutComment(once, comment)).toEqual(emptyDraft);
});

it('needs a comment to request changes, and none to approve', () => {
  expect(withDecision(emptyDraft, 'request-changes')).toBe(emptyDraft);
  expect(withDecision(emptyDraft, 'approve').decision).toBe('approve');
  expect(withDecision(withComment(emptyDraft, comment), 'request-changes').decision).toBe(
    'request-changes',
  );
});

it('changes nothing once it is sent', () => {
  const sent = withDecision(withComment(emptyDraft, comment), 'approve');
  expect(withDecision(sent, 'request-changes')).toBe(sent);
  expect(withComment(sent, { ...comment, kind: 'taste' })).toBe(sent);
  expect(withoutComment(sent, comment)).toBe(sent);
});
