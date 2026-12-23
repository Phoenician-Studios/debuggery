import { marked, type Token, type Tokens } from 'marked';
import { z } from 'zod';
import { conceptIdSchema } from '../concepts/concepts.ts';
import { trackIdSchema } from './tracks.ts';

/** The settings of a lesson: lessons/<id>/lesson.json. */
export const lessonSpecSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  track: trackIdSchema,
  /** Where it comes in its track. Later lessons may lean on earlier ones. */
  order: z.number().int().positive(),
  title: z.string().min(1),
  summary: z.string().min(1),
  minutes: z.number().int().positive(),
  concepts: z.array(conceptIdSchema).min(1),
});

export type LessonSpec = z.infer<typeof lessonSpecSchema>;

export type LessonPart =
  | { kind: 'prose'; html: string }
  /** `output` is what the code prints. CI runs it to make sure. */
  | { kind: 'example'; code: string; output: string };

const isCode = (token: Token | undefined, language: string): token is Tokens.Code =>
  token?.type === 'code' && (token as Tokens.Code).lang === language;

/**
 * Splits a lesson's Markdown into prose and examples. An example is a block in the track's
 * language followed by an `output` block, and code in any other form is refused, so a lesson
 * can't show code that nobody has run.
 */
export function parseLesson(markdown: string, codeBlock: string): LessonPart[] {
  const parts: LessonPart[] = [];
  let prose: Token[] = [];
  const endProse = () => {
    if (prose.length > 0) parts.push({ kind: 'prose', html: marked.parser(prose) });
    prose = [];
  };

  const tokens = marked.lexer(markdown).filter((token) => token.type !== 'space');
  for (let index = 0; index < tokens.length; index += 1) {
    const token = tokens[index];
    if (!token) continue;
    if (token.type !== 'code') {
      prose.push(token);
      continue;
    }
    const output = tokens[index + 1];
    if (!isCode(token, codeBlock) || !isCode(output, 'output')) {
      throw new Error(
        `Every code block has to be \`${codeBlock}\` with its output after it. This one doesn't:\n${token.raw}`,
      );
    }
    endProse();
    parts.push({ kind: 'example', code: token.text, output: output.text });
    index += 1;
  }
  endProse();
  return parts;
}
