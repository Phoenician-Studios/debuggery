import type { ItemId } from '../catalog/itemId.ts';
import { lessons } from '../catalog/lessons.ts';
import { levels } from '../catalog/levels.ts';

const lessonIds = (ids: readonly string[]) => ids.map((id): ItemId => `lesson:${id}`);
// The lists the site shows leave the lessons of these out.
const specs = import.meta.glob<{ lessons?: string[] }>(
  ['../../../incidents/*/incident.json', '../../../reviews/*/review.json'],
  { eager: true, import: 'default' },
);

const needed: Readonly<Record<string, readonly ItemId[]>> = Object.fromEntries([
  ...lessons.map(({ id, buildsOn }) => [`lesson:${id}`, lessonIds(buildsOn)]),
  ...levels.map(({ id, lessons: ids }) => [`level:${id}`, lessonIds(ids)]),
  ...Object.entries(specs).map(([path, { lessons: ids = [] }]) => {
    const [, kind, id] = /(incident|review)s\/([a-z0-9-]+)\//.exec(path) ?? [];
    return [`${kind}:${id}`, lessonIds(ids)];
  }),
]);

/** The lessons that a lesson builds on, or the ones that explain a bug, an incident or a review. */
export const neededLessons = (id: string): readonly ItemId[] => needed[id] ?? [];
