import type { BestScores } from '../best-scores/bestScores.ts';
import { skillOf } from '../concepts/skills.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { distanceTo, wordsIn } from '../search/matchWords.ts';
import type { LevelFilters } from './filters.ts';

export interface ListedLevel extends LevelSummary {
  bugReport: string;
}

/** The Levels that pass every filter, in the order given, or best match first when searching. */
export function findLevels<L extends ListedLevel>(
  levels: readonly L[],
  filters: LevelFilters,
  bestScores: BestScores,
): L[] {
  const words = wordsIn(filters.search);
  return levels
    .filter((level) => passes(level, filters, bestScores))
    .map((level) => ({ level, distance: distanceTo(words, textsOf(level)) }))
    .filter(({ distance }) => distance < Infinity)
    .toSorted((a, b) => a.distance - b.distance)
    .map(({ level }) => level);
}

function passes(level: ListedLevel, filters: LevelFilters, bestScores: BestScores): boolean {
  const { language, skill, difficulty, minutes, progress } = filters;
  const isSolved = bestScores[level.id] !== undefined;
  return (
    (!language || level.language === language) &&
    (!skill || skillOf(level) === skill) &&
    (!difficulty || level.difficulty === difficulty) &&
    (!minutes || level.minutes <= Number(minutes)) &&
    (!progress || isSolved === (progress === 'solved'))
  );
}

/** What a search looks at. The topics are found but never shown, because they hint at the bug. */
function textsOf({ title, bugReport, topics }: ListedLevel): string[] {
  return [title, topics.join(' '), bugReport];
}

/** The opening sentence of a bug report: enough to tell what goes wrong. */
export function firstSentence(report: string): string {
  return /^.+?[.?!](?=\s+[A-Z"“]|$)/s.exec(report)?.[0] ?? report;
}
