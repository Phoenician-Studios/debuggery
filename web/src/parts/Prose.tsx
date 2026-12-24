import { paragraphsOf } from './paragraphs.ts';

/** An explanation in short paragraphs. */
export function Prose({ children }: { children: string }) {
  return paragraphsOf(children).map((paragraph) => <p key={paragraph}>{paragraph}</p>);
}
