import type { CommentKind, Severity } from '../catalog/reviewRecording.ts';

/** What each kind of comment is called, and what it's for. */
export const kindNames: Record<CommentKind, { name: string; about: string }> = {
  correctness: { name: 'Correctness', about: 'It does the wrong thing' },
  security: { name: 'Security', about: 'Somebody can see or do what they shouldn’t' },
  performance: { name: 'Performance', about: 'It does more work than it needs to' },
  'missing-test': { name: 'Missing test', about: 'No test would notice if this broke' },
  taste: { name: 'Taste', about: 'It works, and I’d write it differently' },
};

export const severityAbout: Record<Severity, string> = {
  blocking: 'has to change before the merge',
  'non-blocking': 'worth fixing, and some would merge without it',
  nit: 'a small thing the author may leave as it is',
};
