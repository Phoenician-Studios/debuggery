import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { loadBestScores, type ClearableStore } from '../bug-hunt/progress.ts';
import {
  incidentHref,
  incidentsHref,
  levelHref,
  reviewHref,
  reviewsHref,
  universeHref,
} from '../bug-hunt/useHashRoute.ts';
import type { Difficulty } from '../difficulty/difficulty.ts';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies } from '../galaxy/galaxies.ts';
import { nextStop } from '../galaxy/nextStop.ts';
import { incidents } from '../incidents/catalog.ts';
import { interviews } from '../interviews/catalog.ts';
import { whereYouStopped } from '../learn/whereYouStopped.ts';
import { lessons } from '../lessons/catalog.ts';
import { loadRead } from '../lessons/readLessons.ts';
import { readPlayerProgress, type ItemKind } from '../player-progress/playerProgress.ts';
import {
  blueprintHref,
  interviewHref,
  labsHref,
  learnHref,
  lessonHref,
  problemHref,
  problemsHref,
} from '../practice/practiceRoute.ts';
import { problems } from '../problems/catalog.ts';
import { loadLastEdited, loadSolved } from '../problems/notebook.ts';
import { whereToGo } from '../problems/whereToGo.ts';
import { reviews } from '../reviews/catalog.ts';

export interface PageLink {
  title: string;
  href: string;
}

export interface Activity extends PageLink {
  /** What a finished one is called, as in "2 of 9 solved". */
  done: 'solved' | 'reviewed' | 'read';
  /** Every part of it, in order. The ones without a difficulty have no color of their own. */
  parts: readonly { id: string; difficulty?: Difficulty; isDone: boolean }[];
  /** What to do next, or undefined when it's all done. */
  next: PageLink | undefined;
}

export interface ProgressOverview {
  /** Things that were started and left. */
  unfinished: readonly PageLink[];
  /** Solving things and reading about them are kept apart, because one doesn't show the other. */
  practice: readonly Activity[];
  reading: Activity;
}

interface Item {
  id: string;
  title: string;
  difficulty?: Difficulty;
}

type HrefOf = (id: string) => string;

/** Everything this browser knows about what the player has done. */
export function overviewOf(store: ClearableStore): ProgressOverview {
  const { stateOf } = readPlayerProgress(store);

  const partsOf = (kind: ItemKind, items: readonly Item[]): Activity['parts'] =>
    items.map(({ id, difficulty }) => ({
      id,
      ...(difficulty && { difficulty }),
      isDone: stateOf(kind, id) === 'done',
    }));
  const firstLeft = (kind: ItemKind, items: readonly Item[]) =>
    items.find(({ id }) => stateOf(kind, id) !== 'done');
  const startedIn = (kind: ItemKind, items: readonly Item[], hrefOf: HrefOf) =>
    items.filter(({ id }) => stateOf(kind, id) === 'started').map((item) => linkTo(item, hrefOf));

  const level = nextStop(chartGalaxies(chartedGalaxies, levels), loadBestScores(store))?.level;
  const incident = firstLeft('incident', incidents);
  const review = firstLeft('review', reviews);
  const problem = whereToGo(problems, loadSolved(store), loadLastEdited(store));
  const lab = firstLeft('lab', blueprints);
  const lesson = whereYouStopped(loadRead(store)) ?? firstLeft('lesson', lessons);

  return {
    unfinished: [
      ...startedIn('incident', incidents, incidentHref),
      ...startedIn('review', reviews, reviewHref),
      ...startedIn('problem', problems, problemHref),
      ...startedIn('lab', blueprints, blueprintHref),
      ...startedIn('interview', interviews, interviewHref),
    ],
    practice: [
      {
        title: 'Bug Hunt',
        href: universeHref,
        done: 'solved',
        parts: partsOf('level', levels),
        next: level && linkTo(level, levelHref),
      },
      {
        title: 'Incidents',
        href: incidentsHref,
        done: 'solved',
        parts: partsOf('incident', incidents),
        next: incident && linkTo(incident, incidentHref),
      },
      {
        title: 'Code review',
        href: reviewsHref,
        done: 'reviewed',
        parts: partsOf('review', reviews),
        next: review && linkTo(review, reviewHref),
      },
      {
        title: 'Problems',
        href: problemsHref,
        done: 'solved',
        parts: partsOf('problem', problems),
        next: problem && linkTo(problem, problemHref),
      },
      {
        title: 'Labs',
        href: labsHref,
        done: 'solved',
        parts: partsOf('lab', blueprints),
        next: lab && linkTo(lab, blueprintHref),
      },
    ],
    reading: {
      title: 'Lessons',
      href: learnHref,
      done: 'read',
      parts: partsOf('lesson', lessons),
      next: lesson && linkTo(lesson, lessonHref),
    },
  };
}

function linkTo({ id, title }: Pick<Item, 'id' | 'title'>, hrefOf: HrefOf): PageLink {
  return { title, href: hrefOf(id) };
}
