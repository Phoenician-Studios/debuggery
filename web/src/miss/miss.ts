/** The game's line for a wrong answer. Something kind and useful always follows it. */
export const missPhrase = 'What the debuggery is this?';

/** The first miss is ordinary, and by the third the joke is old. */
const missThatGetsThePhrase = 2;

export function getsThePhrase(missCount: number): boolean {
  return missCount === missThatGetsThePhrase;
}
