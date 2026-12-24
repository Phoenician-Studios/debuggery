/**
 * Whether a line does anything that could cause a bug. A blank line, a comment and a line with
 * nothing but brackets don't, so picking one could only be a mistake.
 */
export function canBeCause(line: string): boolean {
  const text = line.trim();
  const isComment = /^(\/\/|\/\*|\*)/.test(text);
  return !isComment && /[\p{Letter}\p{Number}]/u.test(text);
}
