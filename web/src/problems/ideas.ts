import type { ProblemSummary } from '../catalog/problemSpec.ts';
import { conceptName, type ConceptId } from '../concepts/concepts.ts';
import type { TrackId } from '../subjects/trackIds.ts';

/** Concepts that give away how to solve a Problem. Spotting them is part of the practice. */
const patterns: readonly ConceptId[] = ['stacks', 'recursion', 'sliding-window', 'graphs'];

const mostLessons = 2;

interface Tagged {
  concepts: readonly ConceptId[];
}

/** The Track that teaches what a Problem practices. */
export function trackFor({ language }: Pick<ProblemSummary, 'language'>): TrackId {
  return language === 'sql' ? 'databases' : 'javascript';
}

/** What a Problem practices, in words. A pattern isn't named until the Problem is solved. */
export function describeConcepts({ concepts }: Tagged, isSolved: boolean): string {
  if (isSolved || !concepts.some(namesThePattern)) return concepts.map(conceptName).join(', ');
  const others = concepts.filter((id) => !namesThePattern(id)).map(conceptName);
  return others.length === 0 ? 'A pattern to spot' : `${others.join(', ')} and a pattern to spot`;
}

/** The lessons to read before a Problem: the ones that are mainly about its Concepts. */
export function lessonsBefore<T extends Tagged>({ concepts }: Tagged, lessons: readonly T[]): T[] {
  const nameable = concepts.filter((id) => !namesThePattern(id));
  return lessonsAbout(nameable, lessons).slice(0, mostLessons);
}

/** The lessons about the patterns a Problem was practicing, for after it's solved. */
export function lessonsBehind<T extends Tagged>({ concepts }: Tagged, lessons: readonly T[]): T[] {
  return lessonsAbout(concepts.filter(namesThePattern), lessons);
}

/** Whether a Concept gives away how to solve a Problem. */
export function namesThePattern(id: ConceptId): boolean {
  return patterns.includes(id);
}

/** A lesson lists its main Concept first, so that's the one to match. */
function lessonsAbout<T extends Tagged>(concepts: readonly ConceptId[], lessons: readonly T[]) {
  return concepts.flatMap((id) => lessons.find((lesson) => lesson.concepts[0] === id) ?? []);
}
