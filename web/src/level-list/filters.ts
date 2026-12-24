import { skills, type SkillId } from '../concepts/skills.ts';
import { difficulties, type Difficulty } from '../difficulty/difficulty.ts';
import { levelListHref } from '../bug-hunt/useHashRoute.ts';

export const languages = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  java: 'Java',
  python: 'Python',
} as const;

export type LanguageId = keyof typeof languages;

export const progressChoices = { unsolved: 'Not solved', solved: 'Solved' } as const;

/** The longest a Level may take, in minutes. */
export const timeLimits = ['5', '8'] as const;

/** What the player asked to see. Anything undefined isn't filtered. */
export interface LevelFilters {
  search: string;
  language: LanguageId | undefined;
  skill: SkillId | undefined;
  difficulty: Difficulty | undefined;
  minutes: (typeof timeLimits)[number] | undefined;
  progress: keyof typeof progressChoices | undefined;
}

const searchParam = 'q';
const choices = {
  language: Object.keys(languages) as LanguageId[],
  skill: Object.keys(skills) as SkillId[],
  difficulty: difficulties,
  minutes: timeLimits,
  progress: Object.keys(progressChoices) as (keyof typeof progressChoices)[],
} as const;

/** Reads the filters in an address. A value nobody could have picked counts as no filter. */
export function parseFilters(address: string): LevelFilters {
  const params = new URLSearchParams(address.slice(levelListHref.length));
  const chosen = <T extends string>(name: string, allowed: readonly T[]): T | undefined =>
    allowed.find((value) => value === params.get(name));
  return {
    search: params.get(searchParam) ?? '',
    language: chosen('language', choices.language),
    skill: chosen('skill', choices.skill),
    difficulty: chosen('difficulty', choices.difficulty),
    minutes: chosen('minutes', choices.minutes),
    progress: chosen('progress', choices.progress),
  };
}

export const noFilters = parseFilters(levelListHref);

/** The address of the list with these filters, so it can be shared. */
export function filtersHref({ search, ...picked }: LevelFilters): string {
  const params = new URLSearchParams(
    Object.entries({ [searchParam]: search.trim(), ...picked }).filter(
      (entry): entry is [string, string] => Boolean(entry[1]),
    ),
  );
  return params.size === 0 ? levelListHref : `${levelListHref}?${params}`;
}

export function isFiltered(filters: LevelFilters): boolean {
  return filtersHref(filters) !== levelListHref;
}
