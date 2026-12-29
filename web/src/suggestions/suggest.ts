import type { ClearableStore } from '../storage/store.ts';
import { interviewPlanHref, levelHref, pathHref, progressHref } from '../addresses/hrefs.ts';
import { levels } from '../catalog/levels.ts';
import { loadChoice } from '../interview-plan/choice.ts';
import { finishedIn } from '../study-pages/finished.ts';
import { planFor } from '../interview-plan/plan.ts';
import { loadCurrentPath } from '../paths/currentPath.ts';
import { progressOn } from '../paths/pathProgress.ts';
import { findPath } from '../paths/paths.ts';
import { findPage, type StudyPage } from '../study-pages/studyPages.ts';
import type { ItemId } from '../catalog/itemId.ts';
import { overviewOf } from '../progress/activities.ts';
import { nextInList } from '../next-step/nextInList.ts';
import type { Suggest, Suggestion } from '../next-step/suggestion.ts';

/**
 * What to do after this page. Somebody on a Path or working through an interview plan goes on with
 * that. Anyone else gets the next one in the same list, and something elsewhere on the site after
 * the last one.
 */
export const suggest: Suggest = (store, currentId, inList) =>
  onPath(store, currentId) ?? inPlan(store, currentId) ?? inList ?? elsewhere(store, currentId);

/** Undefined for somebody who isn't on a Path, and on a page the Path doesn't have. */
function onPath(store: ClearableStore, currentId: ItemId): Suggestion | undefined {
  const path = findPath(loadCurrentPath(store) ?? '');
  if (!path?.pages.includes(currentId)) return undefined;

  const { pages, left } = progressOn(path, finishedIn(store).isDone);
  const next = nextInList(pages, currentId, (id) => !left.some((page) => page.id === id));
  const href = pathHref(path.id);
  if (!next || mayGiveAway(pages, currentId, next)) {
    return { label: `Back to your path: ${path.name}`, href };
  }
  return {
    label: `Next on your path: ${next.title}`,
    href: next.href,
    whole: { label: `See the whole path: ${path.name}`, href },
  };
}

/**
 * Whether a page to read could explain what comes next to solve. The tests of the Paths rule that
 * out for two pages in a row, but not when what's between them was already done.
 */
function mayGiveAway(pages: readonly StudyPage[], currentId: ItemId, next: StudyPage): boolean {
  const index = pages.findIndex(({ id }) => id === currentId);
  const isReading = pages[index]?.activity === 'read';
  return isReading && next.activity === 'practice' && pages[index + 1] !== next;
}

/** Undefined without a plan, and on a page the plan doesn't have. */
function inPlan(store: ClearableStore, currentId: ItemId): Suggestion | undefined {
  const choice = loadChoice(store);
  if (!choice) return undefined;
  const pages = planFor(choice).studyDays.flatMap((day) =>
    day.filter(({ isFinished }) => isFinished).map(({ item }) => item),
  );
  if (!pages.some(({ id }) => id === currentId)) return undefined;
  const { isDone } = finishedIn(store);
  const next = nextInList(pages, currentId, (id) =>
    pages.some((page) => page.id === id && isDone(page)),
  );
  if (!next || givesAway(currentId, next.href)) {
    return { label: 'Back to your interview plan', href: interviewPlanHref };
  }
  return { label: `Next in your plan: ${next.title}`, href: next.href };
}

/** Whether the page somebody has just read explains the cause of the bug at an address. */
function givesAway(currentId: ItemId, href: string): boolean {
  return levels.some(
    ({ id, lessons }) =>
      href === levelHref(id) && lessons.some((lesson) => currentId === `lesson:${lesson}`),
  );
}

/** Something half done first, then the first thing left in the order of the Progress page. */
function elsewhere(store: ClearableStore, currentId: ItemId): Suggestion {
  const currentHref = findPage(currentId)?.href;
  const canFollow = ({ href }: { href: string }) =>
    href !== currentHref && !givesAway(currentId, href);
  const { practice, reading } = overviewOf(store);
  for (const { title, halfDone, next } of [...practice, reading]) {
    const started = halfDone.find(canFollow);
    if (started) return { label: `Go on with ${started.title}`, href: started.href };
    if (next && canFollow(next)) {
      return { label: `Next in ${title}: ${next.title}`, href: next.href };
    }
  }
  return { label: 'See your progress', href: progressHref };
}
