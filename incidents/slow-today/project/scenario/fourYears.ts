import { keepFresh } from '../src/refresh.ts';
import { openTestNetwork, type NewSite } from '../support/testNetwork.ts';

export const elmRoad: NewSite = {
  id: 1,
  name: 'Elm Road',
  openedOn: '2023-01-09',
  carsPerDay: 60,
  chargers: 4,
};
const oldMill: NewSite = {
  id: 2,
  name: 'Old Mill',
  openedOn: '2023-09-04',
  carsPerDay: 80,
  chargers: 6,
};
const harbour: NewSite = {
  id: 3,
  name: 'Harbour',
  openedOn: '2024-06-03',
  carsPerDay: 110,
  chargers: 8,
};
const stationSquare: NewSite = {
  id: 4,
  name: 'Station Square',
  openedOn: '2025-03-10',
  carsPerDay: 140,
  chargers: 8,
};
export const airport: NewSite = {
  id: 5,
  name: 'Airport',
  openedOn: '2026-11-02',
  carsPerDay: 240,
  chargers: 16,
};
const sites = [elmRoad, oldMill, harbour, stationSquare, airport];

/** The mornings on which somebody timed the Today page. */
const timedDays = [
  '2023-06-01',
  '2023-12-01',
  '2024-06-01',
  '2024-12-01',
  '2025-06-01',
  '2025-12-01',
  '2026-06-01',
  '2026-12-01',
];

export interface PageTime {
  measuredAt: string;
  site: string;
  cars: number;
  ms: number;
}

/** Runs the network from its first day until the morning Marit writes. */
export async function runFourYears() {
  const network = await openTestNetwork('2023-01-01T00:00:00Z');
  const { clock, lines, pages } = network;
  for (const site of sites) await network.addSite(site);

  let filledUntil = '2023-01-01 00:00';
  const fillUntil = async (moment: string) => {
    await network.chargeBetween(sites, filledUntil, moment);
    filledUntil = moment;
  };

  const pageTimes: PageTime[] = [];
  for (const day of timedDays) {
    await fillUntil(`${day} 09:00`);
    for (const site of [elmRoad, airport].filter(({ openedOn }) => openedOn <= day)) {
      await clock.moveTo(`${day}T09:00:00Z`);
      await pages.today(site);
      const { ms, cars } = lines.at(-1)?.fields ?? {};
      pageTimes.push({
        measuredAt: `${day}T09:00:00Z`,
        site: site.name,
        cars: Number(cars),
        ms: Number(ms),
      });
    }
  }

  await fillUntil('2026-12-10 08:00');
  // Only the last morning is still in the logs.
  lines.length = 0;
  await clock.moveTo('2026-12-10T02:00:00Z');
  await network.cleanUp();
  await clock.moveTo('2026-12-10T08:00:12Z');
  await pages.today(airport);
  await clock.moveTo('2026-12-10T08:01:03Z');
  await pages.today(stationSquare);
  await clock.moveTo('2026-12-10T08:02:20Z');
  await pages.today(elmRoad);
  const close = keepFresh(pages, elmRoad, clock);
  await clock.moveTo('2026-12-10T08:02:58Z');
  close();
  await clock.moveTo('2026-12-10T08:03:41Z');
  await pages.month(elmRoad);
  await clock.moveTo('2026-12-10T08:04:30Z');
  await pages.month(airport);
  await clock.moveTo('2026-12-10T08:05:02Z');
  await pages.today(harbour);
  await clock.moveTo('2026-12-10T08:05:47Z');
  await pages.today(airport);
  await clock.moveTo('2026-12-10T08:06:15Z');
  await pages.today(oldMill);
  await clock.moveTo('2026-12-10T08:07:09Z');
  await pages.month(oldMill);
  await clock.moveTo('2026-12-10T08:08:30Z');
  await pages.today(elmRoad);
  return { ...network, pageTimes };
}
