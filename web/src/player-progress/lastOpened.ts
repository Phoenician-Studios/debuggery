import { z } from 'zod/mini';
import type { Route } from '../addresses/route.ts';
import type { KeyValueStore } from '../bug-hunt/progress.ts';

export const lastOpenedKey = 'debuggery.last-opened';

const openedKinds = [
  'level',
  'incident',
  'review',
  'problem',
  'lab',
  'interview',
  'lesson',
] as const;

const openedSchema = z.object({ kind: z.enum(openedKinds), id: z.string() });

/** One thing to solve or read, whose page was open. Its id can be one that doesn't exist. */
export type OpenedItem = z.infer<typeof openedSchema>;

/** What a route has open to solve or read, or undefined on a list or any other page. */
export function openedAt(route: Route): OpenedItem | undefined {
  switch (route.screen) {
    case 'level':
      return { kind: 'level', id: route.levelId };
    case 'incident':
      return { kind: 'incident', id: route.incidentId };
    case 'review':
      return { kind: 'review', id: route.reviewId };
    case 'problem':
      return { kind: 'problem', id: route.problemId };
    case 'blueprint':
      return { kind: 'lab', id: route.blueprintId };
    case 'interview':
      return { kind: 'interview', id: route.interviewId };
    case 'lesson':
      return { kind: 'lesson', id: route.lessonId };
    default:
      return undefined;
  }
}

/** What this browser had open last. A bug saves nothing until it's solved, so this remembers it. */
export function loadLastOpened(store: KeyValueStore): OpenedItem | undefined {
  try {
    const parsed = openedSchema.safeParse(JSON.parse(store.getItem(lastOpenedKey) ?? 'null'));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

/** If storage is full or blocked, the home page goes by what's saved about the items instead. */
export function saveLastOpened(store: KeyValueStore, item: OpenedItem): void {
  try {
    store.setItem(lastOpenedKey, JSON.stringify(item));
  } catch {
    // Nothing on the page depends on it.
  }
}
