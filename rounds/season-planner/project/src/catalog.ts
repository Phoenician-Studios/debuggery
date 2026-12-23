import type { NewStyle, Style } from './types.ts';

/** Every style the brand is developing, in the order they were added. */
export class Catalog {
  private readonly styles: Style[] = [];
  private nextNumber = 1;

  add(style: NewStyle): Style {
    const created: Style = { ...style, id: `STY-${String(this.nextNumber++).padStart(4, '0')}` };
    this.styles.push(created);
    return created;
  }

  get(id: string): Style | undefined {
    return this.styles.find((style) => style.id === id);
  }

  /** Every style from A to Z, for the catalogue page. */
  list(): Style[] {
    return this.styles.sort((a, b) => a.name.localeCompare(b.name));
  }

  /** The last few styles added, newest first, for the dashboard. */
  recentlyAdded(count: number): Style[] {
    return this.styles.slice(-count).reverse();
  }

  bySeason(season: string): Style[] {
    return this.styles.filter((style) => style.season === season);
  }

  /**
   * Copies a style into a new season so the team can start from last year's work.
   * See BRIEF.md for what it needs to do.
   */
  carryOver(styleId: string, season: string): Style {
    throw new Error(`carryOver(${styleId}, ${season}) isn't built yet`);
  }
}
