import type { ClearableStore } from '../storage/store.ts';
import { interviewPlanHref, levelHref, progressHref } from '../addresses/hrefs.ts';
import { levels } from '../catalog/levels.ts';
import { loadChoice } from '../interview-plan/choice.ts';
import { finishedIn } from '../interview-plan/finished.ts';
import { planFor } from '../interview-plan/plan.ts';
import { findPage } from '../interview-plan/planItems.ts';
import type { ItemId } from '../catalog/itemId.ts';
import { overviewOf } from '../progress/activities.ts';
import { nextInList } from './nextInList.ts';
import type { Suggestion } from './suggestion.ts';

/**
 * What to do after this page. Somebody working through an interview plan goes on with that. Anyone
 * else gets the next one in the same list, and something elsewhere on the site after the last one.
 */
export function suggest(
  store: ClearableStore,
  currentId: ItemId,
  inList: Suggestion | undefined,
): Suggestion {
  return inPlan(store, currentId) ?? inList ?? elsewhere(store, currentId);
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
