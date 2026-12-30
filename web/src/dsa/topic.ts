import type { ColoredLine } from '../code/coloredLine.ts';
import type { LanguageId } from '../languages/languages.ts';
import type { TextPart } from '../lessons/lesson.ts';

export interface BuildContent {
  id: string;
  notesHtml: string;
  code: Readonly<Record<LanguageId, string>>;
  /** The same code, colored by the build. */
  colored: Readonly<Record<LanguageId, readonly ColoredLine[]>>;
  /** What the example prints. It's the same in every language, and CI makes sure. */
  output: string;
}

/** Everything on a topic's page that isn't in its spec. It's only loaded with the page. */
export interface TopicContent {
  overviewHtml: string;
  builds: readonly BuildContent[];
  languageNotes: Readonly<Record<LanguageId, readonly TextPart[]>>;
  /** The interview question at the end of the page and what to say, for topics that have one. */
  explainHtml?: string;
}
