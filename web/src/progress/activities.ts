import { blueprints } from '../blueprints/catalog.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { loadBestScores, type ClearableStore } from '../bug-hunt/progress.ts';
import {
  blueprintHref,
  incidentHref,
  incidentsHref,
  interviewHref,
  interviewPracticeHref,
  labsHref,
  learnHref,
  lessonHref,
  levelHref,
  problemHref,
  problemsHref,
  reviewHref,
  reviewsHref,
  universeHref,
} from '../addresses/hrefs.ts';
import type { Difficulty } from '../difficulty/difficulty.ts';
import { chartGalaxies } from '../galaxy/chart.ts';
import { chartedGalaxies } from '../galaxy/galaxies.ts';
import { nextStop } from '../galaxy/nextStop.ts';
import { incidents } from '../incidents/catalog.ts';
import { interviews } from '../interviews/catalog.ts';
import { whereYouStopped } from '../learn/whereYouStopped.ts';
import { lessons } from '../lessons/catalog.ts';
import { loadRead } from '../lessons/readLessons.ts';
import type { IconId } from '../menu/SectionIcon.tsx';
import { readPlayerProgress, type ItemKind } from '../player-progress/playerProgress.ts';
import { problems } from '../problems/catalog.ts';
import { loadLastEdited, loadSolved } from '../problems/notebook.ts';
import { whereToGo } from '../problems/whereToGo.ts';
import { reviews } from '../reviews/catalog.ts';
import { countOf, sharesOf, type Count, type Share } from './shares.ts';

export interface PageLink {
  title: string;
  href: string;
}

export interface Activity extends PageLink {
  /** What a finished one is called, as in "2 of 9 solved". */
  done: 'solved' | 'reviewed' | 'read';
  /** What the things in it are called on screen, as in "43 bugs". */
  plural: string;
  icon: IconId;
  /** Every part of it, in order. The ones without a difficulty have no color of their own. */
  parts: readonly { id: string; difficulty?: Difficulty; isDone: boolean }[];
  /** The same parts counted by difficulty, for a bar that says how far each one is. */
  shares: readonly Share[];
  /** What was started here and left, in the order it's listed on its own page. */
  halfDone: readonly PageLink[];
  /** What to do next, or undefined when it's all done. */
  next: PageLink | undefined;
}

export interface ProgressOverview {
  /**
   * Where to practice, in the order the page lists it. Interview practice is only in it while an
   * interview is half done. Solving things and reading about them are kept apart, because one
   * doesn't show the other.
   */
  practice: readonly Activity[];
  reading: Activity;
  totals: {
    /** Everything there is to solve, with how much of each difficulty is done. */
    practice: Count & { shares: readonly Share[] };
    reading: Count;
  };
}

interface Item {
  id: string;
  title: string;
  difficulty?: Difficulty;
}

type HrefOf = (id: string) => string;

/** One kind of thing to do: where its list is, what's in it and where each one opens. */
interface Section extends Pick<Activity, 'title' | 'href' | 'done' | 'plural' | 'icon'> {
  kind: ItemKind;
  items: readonly Item[];
  hrefOf: HrefOf;
}

const bugHunt: Section = {
  title: 'Bug Hunt',
  href: universeHref,
  done: 'solved',
  plural: 'bugs',
  icon: 'bug-hunt',
  kind: 'level',
  items: levels,
  hrefOf: levelHref,
};
const incidentRoom: Section = {
  title: 'Incidents',
  href: incidentsHref,
  done: 'solved',
  plural: 'incidents',
  icon: 'incidents',
  kind: 'incident',
  items: incidents,
  hrefOf: incidentHref,
};
const codeReview: Section = {
  title: 'Code review',
  href: reviewsHref,
  done: 'reviewed',
  plural: 'code reviews',
  icon: 'reviews',
  kind: 'review',
  items: reviews,
  hrefOf: reviewHref,
};
const problemSet: Section = {
  title: 'Problems',
  href: problemsHref,
  done: 'solved',
  plural: 'problems',
  icon: 'problems',
  kind: 'problem',
  items: problems,
  hrefOf: problemHref,
};
const labs: Section = {
  title: 'Labs',
  href: labsHref,
  done: 'solved',
  plural: 'labs',
  icon: 'labs',
  kind: 'lab',
  items: blueprints,
  hrefOf: blueprintHref,
};
const lessonShelf: Section = {
  title: 'Lessons',
  href: learnHref,
  done: 'read',
  plural: 'lessons',
  icon: 'learn',
  kind: 'lesson',
  items: lessons,
  hrefOf: lessonHref,
};

/** Everything this browser knows about what the player has done. */
export function overviewOf(store: ClearableStore): ProgressOverview {
  const { stateOf } = readPlayerProgress(store);

  const firstLeft = ({ kind, items }: Section) =>
    items.find(({ id }) => stateOf(kind, id) !== 'done');
  const startedIn = ({ kind, items, hrefOf }: Pick<Section, 'kind' | 'items' | 'hrefOf'>) =>
    items.filter(({ id }) => stateOf(kind, id) === 'started').map((item) => linkTo(item, hrefOf));
  const activityOf = (section: Section, next: Item | undefined): Activity => {
    const { title, href, done, plural, icon, kind, items, hrefOf } = section;
    const parts = items.map(({ id, difficulty }) => ({
      id,
      ...(difficulty && { difficulty }),
      isDone: stateOf(kind, id) === 'done',
    }));
    return {
      title,
      href,
      done,
      plural,
      icon,
      parts,
      shares: sharesOf(parts, title),
      halfDone: startedIn(section),
      next: next && linkTo(next, hrefOf),
    };
  };

  const level = nextStop(chartGalaxies(chartedGalaxies, levels), loadBestScores(store))?.level;
  const problem = whereToGo(problems, loadSolved(store), loadLastEdited(store));
  const lesson = whereYouStopped(loadRead(store)) ?? firstLeft(lessonShelf);
  const interviewsLeft = startedIn({ kind: 'interview', items: interviews, hrefOf: interviewHref });

  const practice = [
    activityOf(bugHunt, level),
    activityOf(incidentRoom, firstLeft(incidentRoom)),
    activityOf(codeReview, firstLeft(codeReview)),
    activityOf(problemSet, problem),
    activityOf(labs, firstLeft(labs)),
  ];
  const reading = activityOf(lessonShelf, lesson);
  const toSolve = practice.flatMap(({ parts }) => parts);

  return {
    practice: inPageOrder([
      ...practice,
      ...(interviewsLeft.length > 0 ? [interviewPractice(interviewsLeft)] : []),
    ]),
    reading,
    totals: {
      practice: { ...countOf(toSolve), shares: sharesOf(toSolve, namesOfUngraded(practice)) },
      reading: countOf(reading.parts),
    },
  };
}

/** What to call the parts that have no difficulty: the activities they come from. */
function namesOfUngraded(activities: readonly Activity[]): string {
  return activities
    .filter(({ parts }) => parts.some(({ difficulty }) => !difficulty))
    .map(({ title }) => title)
    .join(', ');
}

/** Nothing in it is scored or solved, so it has no parts to count. */
function interviewPractice(halfDone: readonly PageLink[]): Activity {
  return {
    title: 'Interview practice',
    href: interviewPracticeHref,
    done: 'solved',
    plural: 'interviews',
    icon: 'interviews',
    parts: [],
    shares: [],
    halfDone,
    next: undefined,
  };
}

/**
 * Whatever has something half done comes first, and what's all done comes last. Otherwise the
 * order is the menu's.
 */
function inPageOrder(activities: readonly Activity[]): Activity[] {
  const rank = ({ halfDone, next }: Activity) => {
    if (halfDone.length > 0) return 0;
    return next ? 1 : 2;
  };
  return [...activities].sort((a, b) => rank(a) - rank(b));
}

function linkTo({ id, title }: Pick<Item, 'id' | 'title'>, hrefOf: HrefOf): PageLink {
  return { title, href: hrefOf(id) };
}
