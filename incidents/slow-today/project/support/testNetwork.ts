import { cleanUp } from '../src/cleanUp.ts';
import type { LogFields } from '../src/log.ts';
import { Pages } from '../src/pages.ts';
import { schema } from '../src/schema.ts';
import { Sessions } from '../src/sessions.ts';
import { TestClock } from './testClock.ts';
import { TestDatabase } from './testDatabase.ts';

export interface LogLine {
  at: string;
  level: 'info' | 'warn';
  message: string;
  fields: LogFields;
}

export interface NewSite {
  id: number;
  name: string;
  /** The first day, such as 2023-01-09. */
  openedOn: string;
  carsPerDay: number;
  chargers: number;
}

/** How long one block of 8 kB takes to come from the disk of a small cloud database. */
const msPerBlock = 0.5;

/** A network of charging sites on an empty database. */
export async function openTestNetwork(start: string) {
  const clock = new TestClock(start);
  const db = await TestDatabase.empty((blocks) => clock.pass(Math.round(blocks * msPerBlock)));
  await db.run(schema);

  const lines: LogLine[] = [];
  const write = (level: LogLine['level']) => (message: string, fields: LogFields) =>
    void lines.push({ at: clock.now().toISOString(), level, message, fields });
  const log = { info: write('info'), warn: write('warn') };
  const pages = new Pages({ sessions: new Sessions(db), clock, log });

  const addSite = ({ id, name, openedOn }: NewSite) =>
    db.query('insert into sites (id, name, opened_on) values ($1, $2, $3)', [id, name, openedOn]);

  const charge = (siteId: number, startedAt: string, kwh = 20) =>
    db.query(
      `insert into charging_sessions (site_id, charger, started_at, ended_at, kwh, tariff)
       values ($1, 1, $2::timestamp, $2::timestamp + interval '35 minutes', $3, 'guest')`,
      [siteId, startedAt, kwh],
    );

  /** Fills in every car between two moments, in the order they came, spread over each day. */
  const chargeBetween = async (sites: readonly NewSite[], from: string, until: string) => {
    await db.query(
      `insert into charging_sessions (site_id, charger, started_at, ended_at, kwh, tariff)
       select site.id, 1 + car % site.chargers, start, start + interval '35 minutes',
         8 + (car * 37 + extract(doy from day)::integer) % 45,
         case when car % 3 = 0 then 'member' else 'guest' end
       from (select $2::text::timestamp, $3::text::timestamp) as limits(first, last)
       cross join json_to_recordset($1::json)
         as site(id integer, "openedOn" date, "carsPerDay" integer, chargers integer)
       cross join generate_series(limits.first::date, limits.last::date, interval '1 day') as day
       cross join generate_series(0, site."carsPerDay" - 1) as car
       cross join lateral (
         select date_trunc('second', day + (car + 0.5) * interval '1 day' / site."carsPerDay")
       ) as moment(start)
       where start >= site."openedOn" and start >= limits.first and start < limits.last
       order by start, site.id`,
      [JSON.stringify(sites), from, until],
    );
    // PostgreSQL does this by itself every now and then. It keeps what the planner knows up to date.
    await db.run('vacuum analyze');
  };

  return {
    clock,
    db,
    lines,
    pages,
    addSite,
    charge,
    chargeBetween,
    cleanUp: () => cleanUp(db, log, clock.now().toISOString().slice(0, 10)),
  };
}
