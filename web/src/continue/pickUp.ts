import type { ClearableStore } from '../storage/store.ts';
import { interviewHref, interviewPlanHref } from '../addresses/hrefs.ts';
import { choiceAsText, loadChoice } from '../interview-plan/choice.ts';
import { interviews } from '../catalog/interviews.ts';
import type { IconId } from '../menu/SectionIcon.tsx';
import { loadLastOpened } from '../player-progress/lastOpened.ts';
import { readPlayerProgress } from '../player-progress/playerProgress.ts';
import { overviewOf, type Activity } from '../progress/activities.ts';
import { lessonShelf, practiceSections, type Section } from '../progress/sections.ts';

/** Something to go on with, and why it's this one. */
export interface PickUp {
  reason: 'plan' | 'left off' | 'next';
  /** The section it's in. */
  section: string;
  icon: IconId;
  title: string;
  href: string;
}

type Shelf = Pick<Section, 'title' | 'icon' | 'kind' | 'items' | 'hrefOf'>;

const interviewShelf: Shelf = {
  title: 'Interview practice',
  icon: 'interviews',
  kind: 'interview',
  items: interviews,
  hrefOf: interviewHref,
};

const shelves: readonly Shelf[] = [...practiceSections, lessonShelf, interviewShelf];

/**
 * What a returning player goes on with, the likeliest first: an interview plan, and then what they
 * were doing or what follows it. Empty when there's nothing left to do.
 */
export function pickUpsFor(store: ClearableStore): readonly PickUp[] {
  const plan = loadChoice(store);
  const item = itemToGoOnWith(store);
  return [
    ...(plan
      ? [
          {
            reason: 'plan' as const,
            section: 'Interview plan',
            icon: 'interviews' as const,
            title: choiceAsText(plan),
            href: interviewPlanHref,
          },
        ]
      : []),
    ...(item ? [item] : []),
  ];
}

/** Whether it's something to solve, which can take an account (ADR 0080). Reading never does. */
export function isToSolve({ section }: PickUp): boolean {
  return practiceSections.some(({ title }) => title === section);
}

function itemToGoOnWith(store: ClearableStore): PickUp | undefined {
  const { practice, reading, totals } = overviewOf(store);
  const activities = [...practice, reading];
  const last = lastOpenedItem(store);
  if (last && !last.isDone) return last.pickUp;

  const nextInTheSamePlace = activities.find(({ title }) => title === last?.pickUp.section);
  const hasOnlyRead = totals.practice.done === 0 && totals.reading.done > 0;
  const candidates = [
    nextInTheSamePlace && nextIn(nextInTheSamePlace),
    ...activities.map(halfDoneIn),
    hasOnlyRead ? nextIn(reading) : undefined,
    ...activities.map(nextIn),
  ];
  return candidates.find((candidate) => candidate !== undefined);
}

function lastOpenedItem(store: ClearableStore): { pickUp: PickUp; isDone: boolean } | undefined {
  const opened = loadLastOpened(store);
  const shelf = shelves.find(({ kind }) => kind === opened?.kind);
  // An old link can lead to something that's gone.
  const item = shelf?.items.find(({ id }) => id === opened?.id);
  if (!shelf || !item) return undefined;
  return {
    pickUp: {
      reason: 'left off',
      section: shelf.title,
      icon: shelf.icon,
      title: item.title,
      href: shelf.hrefOf(item.id),
    },
    isDone: readPlayerProgress(store).stateOf(shelf.kind, item.id) === 'done',
  };
}

function halfDoneIn({ title: section, icon, halfDone: [first] }: Activity): PickUp | undefined {
  return first && { reason: 'left off', section, icon, ...first };
}

function nextIn({ title: section, icon, next }: Activity): PickUp | undefined {
  return next && { reason: 'next', section, icon, ...next };
}
