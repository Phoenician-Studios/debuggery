export const complexityTitle = 'Time and space complexity';
export const followUpTitle = 'A follow-up question';

/** What an interviewer asks once the code works. Its points are folded away. */
export interface LastQuestion {
  title: typeof complexityTitle | typeof followUpTitle;
  /** Markdown. */
  text: string;
}

/** Takes the question off the end of an approach, so a page can ask it on its own. */
export function splitApproach(markdown: string): { approach: string; question?: LastQuestion } {
  for (const title of [complexityTitle, followUpTitle] as const) {
    const heading = `### ${title}\n`;
    const start = markdown.indexOf(heading);
    if (start !== -1) {
      return {
        approach: markdown.slice(0, start).trimEnd(),
        question: { title, text: markdown.slice(start + heading.length).trimStart() },
      };
    }
  }
  return { approach: markdown };
}
