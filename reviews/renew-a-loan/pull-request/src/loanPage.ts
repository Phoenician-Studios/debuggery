import type { WaitingMember } from './loanStore.ts';

/** The line under each tool on "My loans". */
export function dueLine(dueOn: string): string {
  return `Due back on ${dueOn}`;
}

/** What the page says when a tool can't be kept longer because of the waiting list. */
export function waitingLine(waiting: WaitingMember[]): string {
  const people = waiting.length === 1 ? '1 person is' : `${waiting.length} people are`;
  return `${people} waiting for this tool, so you can't renew it.`;
}
