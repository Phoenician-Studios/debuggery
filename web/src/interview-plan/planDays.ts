/** The time a question from a page takes: answer it out loud, then compare. */
export const minutesPerQuestion = 3;

/** Practice is only split into parts that are worth sitting down for. */
const shortestStart = 10;
const shortestRest = 5;

/** Something to do before the interview. */
export interface PlanItem {
  id: string;
  /** Practice can be left and picked up the next day. Reading is done in one go. */
  activity: 'read' | 'practice';
  minutes: number;
  /** The question at the end of its page. Not every page has one. */
  questionId?: string;
}

/** An item, or the part of it that's for one day. */
export interface Task<Item extends PlanItem> {
  item: Item;
  minutes: number;
  /** It was started the day before. */
  isContinued: boolean;
  /** Nothing of it is left for the day after. */
  isFinished: boolean;
}

export type StudyDay<Item extends PlanItem> = readonly Task<Item>[];

export interface TimeToStudy {
  days: number;
  minutesPerDay: number;
}

/**
 * Cuts a list into days and keeps its order. No day takes longer than there is time for. Practice
 * that doesn't fit goes on the next day. The last day skips it, because nothing builds on it, and
 * starts nothing that can't be finished. A short list gives fewer days.
 */
export function planDays<Item extends PlanItem>(
  items: readonly Item[],
  { days, minutesPerDay }: TimeToStudy,
): StudyDay<Item>[] {
  const waiting = items.map((item) => wholeTask(item));
  const planned: StudyDay<Item>[] = [];

  while (planned.length < days && waiting.length > 0) {
    const daysAfter = days - planned.length - 1;
    const today: Task<Item>[] = [];
    let minutesLeft = minutesPerDay;

    for (let next = waiting[0]; next; next = waiting[0]) {
      if (minutesOf(next) <= minutesLeft) {
        today.push(next);
        minutesLeft -= minutesOf(next);
        waiting.shift();
        continue;
      }
      if (next.item.activity === 'read') break;
      if (daysAfter === 0) {
        waiting.shift();
        continue;
      }
      const start = Math.min(minutesLeft, next.minutes - shortestRest);
      const rest = next.minutes - start;
      if (start >= shortestStart && rest <= daysAfter * minutesPerDay) {
        today.push({ ...next, minutes: start, isFinished: false });
        waiting[0] = { ...next, minutes: rest, isContinued: true };
      }
      break;
    }
    if (today.length === 0) break;
    planned.push(today);
  }
  return planned;
}

function wholeTask<Item extends PlanItem>(item: Item): Task<Item> {
  return { item, minutes: item.minutes, isContinued: false, isFinished: true };
}

/** With the time to answer the question about it. */
function minutesOf({ item, minutes }: Task<PlanItem>): number {
  return minutes + (item.questionId ? minutesPerQuestion : 0);
}

export function minutesOfDay(day: StudyDay<PlanItem>): number {
  return day.reduce((sum, task) => sum + minutesOf(task), 0);
}
