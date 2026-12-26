import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import type { ClearableStore } from '../bug-hunt/progress.ts';
import { incidentsHref, reviewsHref } from '../bug-hunt/useHashRoute.ts';
import { skillOf, skills, type SkillId } from '../concepts/skills.ts';
import { incidents } from '../incidents/catalog.ts';
import { lessons } from '../lessons/catalog.ts';
import { filtersHref, noFilters } from '../level-list/filters.ts';
import { readPlayerProgress, type ItemKind } from '../player-progress/playerProgress.ts';
import { blueprintHref, problemHref } from '../practice/practiceRoute.ts';
import { problems } from '../problems/catalog.ts';
import { reviews } from '../reviews/catalog.ts';
import type { PageLink } from './activities.ts';

/** Something to solve that trains one skill, and where to find it. */
export interface PracticeItem {
  skill: SkillId | undefined;
  isDone: boolean;
  link: PageLink;
}

export interface ReadingItem {
  skill: SkillId | undefined;
  isDone: boolean;
}

export interface Count {
  done: number;
  total: number;
}

export interface SkillProgress {
  id: SkillId;
  name: string;
  /** Kept apart, because having read about something doesn't show that you can do it. */
  practice: Count;
  reading: Count;
  /** What to practice on. Only for a skill the player has read about and never practiced. */
  suggestion: PageLink | undefined;
}

/**
 * Frontend has lessons and nothing to practice yet. Debugging is what every bug and incident
 * trains, whatever it's about, so it would only repeat the rest of the page.
 */
const leftOut: readonly SkillId[] = ['frontend', 'debugging'];

/** How far the player is with each skill. The practice comes in the order to suggest it. */
export function countSkills(
  practice: readonly PracticeItem[],
  reading: readonly ReadingItem[],
): SkillProgress[] {
  const ids = (Object.keys(skills) as SkillId[]).filter((id) => !leftOut.includes(id));
  return ids.map((id) => {
    const toPractice = practice.filter(({ skill }) => skill === id);
    const practiced = countOf(toPractice);
    const read = countOf(reading.filter(({ skill }) => skill === id));
    const isOnlyRead = read.done > 0 && practiced.done === 0;
    return {
      id,
      name: skills[id],
      practice: practiced,
      reading: read,
      suggestion: isOnlyRead ? toPractice[0]?.link : undefined,
    };
  });
}

function countOf(items: readonly { isDone: boolean }[]): Count {
  return { done: items.filter(({ isDone }) => isDone).length, total: items.length };
}

export function isStarted({ practice, reading }: SkillProgress): boolean {
  return practice.done + reading.done > 0;
}

/** The skills of everything on the site, as far as this browser knows. */
export function skillProgressOf(store: ClearableStore): SkillProgress[] {
  const { stateOf } = readPlayerProgress(store);
  const isDone = (kind: ItemKind, id: string) => stateOf(kind, id) === 'done';
  return countSkills(
    [
      ...levels.map((level) => ({
        skill: skillOf(level),
        isDone: isDone('level', level.id),
        link: bugsAbout(skillOf(level)),
      })),
      ...problems.map((problem) => ({
        skill: skillOf(problem),
        isDone: isDone('problem', problem.id),
        link: { title: problem.title, href: problemHref(problem.id) },
      })),
      ...blueprints.map(({ id, title }) => ({
        skill: 'system-design' as const,
        isDone: isDone('lab', id),
        link: { title, href: blueprintHref(id) },
      })),
      ...incidents.map((incident) => ({
        skill: skillOf(incident),
        isDone: isDone('incident', incident.id),
        // Naming the one that fits would give its cause away.
        link: { title: 'Look into an incident', href: incidentsHref },
      })),
      ...reviews.map((review) => ({
        skill: skillOf(review),
        isDone: isDone('review', review.id),
        link: { title: 'Review a pull request', href: reviewsHref },
      })),
    ],
    lessons.map((lesson) => ({ skill: skillOf(lesson), isDone: isDone('lesson', lesson.id) })),
  );
}

/** The list of bugs, since one title beside the skill would say what's wrong in it. */
function bugsAbout(skill: SkillId | undefined): PageLink {
  return { title: 'Find a bug', href: filtersHref({ ...noFilters, skill, progress: 'unsolved' }) };
}
