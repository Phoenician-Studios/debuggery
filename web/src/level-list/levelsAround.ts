import type { ChartedConstellation } from '../galaxy/chart.ts';
import type { ItemList } from '../list-nav/itemList.ts';
import type { LevelSummary } from '../levels/recording.ts';
import { levels } from '../catalog/levels.ts';
import { galaxyHref, universeHref } from '../addresses/hrefs.ts';

/**
 * The Level list as it was when a Level was opened from it. It's kept because solving that Level can
 * take it out of the list, when the filter is "Not solved".
 */
export interface OpenedList {
  /** With its filters. */
  href: string;
  levelIds: readonly string[];
}

/**
 * The Levels to go through from this one: the list the player opened it from, or its galaxy when
 * they came from anywhere else.
 */
export function levelsAround(
  levelId: string,
  chart: readonly ChartedConstellation<LevelSummary>[],
  openedList: OpenedList | undefined,
): Pick<ItemList, 'name' | 'href' | 'items'> {
  if (openedList) {
    const { href, levelIds } = openedList;
    const isFiltered = levelIds.length < levels.length;
    // The next bug to solve can be one that the filters leave out.
    if (!isFiltered || !levelIds.includes(levelId))
      return { name: 'All bugs', href, items: levels };
    const listed = levelIds.flatMap((id) => levels.filter((level) => level.id === id));
    return { name: 'Filtered bugs', href, items: listed };
  }
  const galaxy = chart.find(({ stars }) => stars.some(({ level }) => level.id === levelId))?.galaxy;
  if (!galaxy) return { name: 'All galaxies', href: universeHref, items: levels };
  return {
    name: galaxy.name,
    href: galaxyHref(galaxy.id),
    items: chart
      .filter((each) => each.galaxy === galaxy)
      .flatMap(({ stars }) => stars.map(({ level }) => level)),
  };
}
