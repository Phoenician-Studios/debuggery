import type { Clock } from './clock.ts';
import type { Log } from './log.ts';
import type { Session, Sessions } from './sessions.ts';

export interface Site {
  id: number;
  name: string;
}

export interface PagesDeps {
  sessions: Sessions;
  clock: Clock;
  log: Log;
}

export interface Page {
  cars: Session[];
  totalKwh: number;
}

const slowAfterMs = 1_000;

const keepForMs = 60_000;

/** The two pages the people at a site look at. */
export class Pages {
  private readonly deps: PagesDeps;
  private readonly kept = new Map<number, { page: Page; until: number }>();

  constructor(deps: PagesDeps) {
    this.deps = deps;
  }

  async today(site: Site): Promise<Page> {
    const now = this.deps.clock.now();
    const kept = this.kept.get(site.id);
    if (kept && now.getTime() < kept.until) return kept.page;
    const day = now.toISOString().slice(0, 10);
    const page = await this.show('Today', site, () => this.deps.sessions.onDay(site.id, day));
    this.kept.set(site.id, { page, until: now.getTime() + keepForMs });
    return page;
  }

  month(site: Site): Promise<Page> {
    const month = this.deps.clock.now().toISOString().slice(0, 7);
    return this.show('Month', site, () => this.deps.sessions.inMonth(site.id, month));
  }

  private async show(page: string, site: Site, load: () => Promise<Session[]>): Promise<Page> {
    const { clock, log } = this.deps;
    const start = clock.now().getTime();
    const cars = await load();
    const ms = clock.now().getTime() - start;
    const write = ms > slowAfterMs ? log.warn : log.info;
    write('page shown', { page, site: site.name, cars: cars.length, ms });
    return { cars, totalKwh: cars.reduce((sum, { kwh }) => sum + kwh, 0) };
  }
}
