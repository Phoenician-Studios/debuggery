import { LanguageSwitch } from '../../dsa/LanguageSwitch.tsx';
import { findLanguage, type LanguageId } from '../../dsa/languages.ts';
import type { LessonId } from './content.ts';
import { hashOf, type Place } from './place.ts';

type Entry = string | { title: string; lesson: LessonId };

/** Six lessons that are written three times today, once per language. */
const basics: readonly Entry[] = [
  { title: 'Variables and types', lesson: 'variables' },
  'Conditions and loops',
  'Functions',
  'Strings',
  'Arrays',
  'Objects and classes',
];

/** Listed under JavaScript and TypeScript today, although none of them is about it. */
const anyLanguage: readonly Entry[] = [
  { title: 'Recursion', lesson: 'recursion' },
  'Sliding windows',
  'Unit tests',
  'HTTP requests and responses',
  'Cookies and sessions',
  'OAuth 2.0 and OpenID Connect',
];

const onlyIn: Record<LanguageId, readonly Entry[]> = {
  typescript: ['The this keyword', 'Type conversion and coercion', 'Type narrowing'],
  java: ['== and equals', 'Records and sealed types', 'Streams'],
  python: ['Decorators', 'Generators and iterators'],
};

interface LessonListProps {
  place: Place;
  onLanguage: (language: LanguageId) => void;
}

/** Where the lessons would be found: by what they teach, and in the language the reader chose. */
export function LessonList({ place, onLanguage }: LessonListProps) {
  const { name } = findLanguage(place.language);
  const group = (title: string, about: string, entries: readonly Entry[]) => (
    <section aria-label={title}>
      <h2>{title}</h2>
      <p>{about}</p>
      <ul className="any-list">
        {entries.map((entry) =>
          typeof entry === 'string' ? (
            <li key={entry}>{entry}</li>
          ) : (
            <li key={entry.title}>
              <a href={hashOf({ ...place, screen: entry.lesson })}>{entry.title}</a>
            </li>
          ),
        )}
      </ul>
    </section>
  );
  return (
    <article className="lesson topic lesson-list">
      <a className="back-link" href="https://debuggery.io/#/learn">
        ← Learn
      </a>
      <h1>Programming</h1>
      <p className="topic__summary">Choose a language, and every lesson opens in it.</p>
      <LanguageSwitch language={place.language} onChange={onLanguage} />
      {group('The basics', `The same six lessons in every language, here in ${name}.`, basics)}
      {group(
        'For any language',
        `The idea is the same everywhere. The code is ${name}.`,
        anyLanguage,
      )}
      {group(`Only in ${name}`, 'These change when you switch.', onlyIn[place.language])}
      <p className="topic__summary">Only the two linked lessons open in this prototype.</p>
    </article>
  );
}
