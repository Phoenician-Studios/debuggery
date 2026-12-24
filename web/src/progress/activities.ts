import { blueprints } from '../blueprints/catalog.ts';
import { loadSolvedBlueprints } from '../blueprints/solved.ts';
import { startedBlueprintIds } from '../blueprints/startedBlueprints.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { loadBestScores, type KeyValueStore } from '../bug-hunt/progress.ts';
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
import { startedIncidentIds } from '../incidents/caseFile.ts';
import { incidents } from '../incidents/catalog.ts';
import { unfinishedInterviewIds } from '../interviews/answers.ts';
import { interviews } from '../interviews/catalog.ts';
import { whereYouStopped } from '../learn/whereYouStopped.ts';
import { lessons } from '../lessons/catalog.ts';
import { loadRead } from '../lessons/readLessons.ts';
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
import { loadDraft, loadLastEdited, loadSolved } from '../problems/notebook.ts';
import { whereToGo } from '../problems/whereToGo.ts';
import { reviews } from '../reviews/catalog.ts';
import { startedReviewIds } from '../reviews/savedReviews.ts';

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

/** Everything this browser knows about what the player has done. */
export function overviewOf(store: KeyValueStore): ProgressOverview {
  const scores = loadBestScores(store);
  const solvedProblems = loadSolved(store);
  const solvedLabs = loadSolvedBlueprints(store);
  const readLessons = loadRead(store);

  const hasScore = (id: string) => scores[id] !== undefined;
  const level = nextStop(chartGalaxies(chartedGalaxies, levels), scores)?.level;
  const incident = incidents.find(({ id }) => !hasScore(id));
  const review = reviews.find(({ id }) => !hasScore(id));
  const problem = whereToGo(problems, solvedProblems, loadLastEdited(store));
  const lab = blueprints.find(({ id }) => !solvedLabs.includes(id));
  const lesson =
    whereYouStopped(readLessons) ?? lessons.find(({ id }) => !readLessons.includes(id));

  const started = startedIncidentIds(store);
  const startedIncidents = incidents.filter(({ id }) => !hasScore(id) && started.includes(id));
  const reviewIds = startedReviewIds(store);
  const startedReviews = reviews.filter(({ id }) => !hasScore(id) && reviewIds.includes(id));
  const startedProblems = problems.filter(
    ({ id }) => !solvedProblems.includes(id) && loadDraft(store, id) !== null,
  );

  const labIds = startedBlueprintIds(store);
  const startedLabs = blueprints.filter(
    ({ id }) => !solvedLabs.includes(id) && labIds.includes(id),
  );

  const interviewIds = unfinishedInterviewIds(store);
  const unfinishedInterviews = interviews.filter(({ id }) => interviewIds.includes(id));

  return {
    unfinished: [
      ...startedIncidents.map((each) => linkTo(each, incidentHref)),
      ...startedReviews.map((each) => linkTo(each, reviewHref)),
      ...startedProblems.map((each) => linkTo(each, problemHref)),
      ...startedLabs.map((each) => linkTo(each, blueprintHref)),
      ...unfinishedInterviews.map((each) => linkTo(each, interviewHref)),
    ],
    practice: [
      {
        title: 'Bug Hunt',
        href: universeHref,
        done: 'solved',
        parts: partsOf(levels, hasScore),
        next: level && linkTo(level, levelHref),
      },
      {
        title: 'Incidents',
        href: incidentsHref,
        done: 'solved',
        parts: partsOf(incidents, hasScore),
        next: incident && linkTo(incident, incidentHref),
      },
      {
        title: 'Code review',
        href: reviewsHref,
        done: 'reviewed',
        parts: partsOf(reviews, hasScore),
        next: review && linkTo(review, reviewHref),
      },
      {
        title: 'Problems',
        href: problemsHref,
        done: 'solved',
        parts: partsOf(problems, (id) => solvedProblems.includes(id)),
        next: problem && linkTo(problem, problemHref),
      },
      {
        title: 'Labs',
        href: labsHref,
        done: 'solved',
        parts: partsOf(blueprints, (id) => solvedLabs.includes(id)),
        next: lab && linkTo(lab, blueprintHref),
      },
    ],
    reading: {
      title: 'Lessons',
      href: learnHref,
      done: 'read',
      parts: partsOf(lessons, (id) => readLessons.includes(id)),
      next: lesson && linkTo(lesson, lessonHref),
    },
  };
}

function linkTo({ id, title }: { id: string; title: string }, hrefOf: (id: string) => string) {
  return { title, href: hrefOf(id) };
}

function partsOf(
  items: readonly { id: string; difficulty?: Difficulty }[],
  isDone: (id: string) => boolean,
): Activity['parts'] {
  return items.map(({ id, difficulty }) => ({
    id,
    ...(difficulty && { difficulty }),
    isDone: isDone(id),
  }));
}
