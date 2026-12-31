import { describe, expect, it } from 'vitest';
import { difficulties } from '../difficulty/difficulty.ts';
import { blueprints } from '../catalog/blueprints.ts';
import { findLesson } from '../catalog/lessons.ts';
import { required } from '../test/required.ts';
import { incidents } from '../catalog/incidents.ts';
import { loadIncident } from './loadIncident.ts';
import { logPin, planPin, rowPin } from './pins.ts';

it('lists the easiest incidents first', () => {
  const order = incidents.map(({ difficulty }) => difficulties.indexOf(difficulty));
  expect(order).toEqual(order.toSorted((a, b) => a - b));
  expect(incidents[0]?.difficulty).toBe('easy');
});

describe.each(incidents.map(({ id }) => id))('%s', (id) => {
  it('only links to a lab that exists', async () => {
    const { lab } = await loadIncident(id);
    expect([undefined, ...blueprints.map((each) => each.id)]).toContain(lab);
  });

  it('only links to lessons that exist', async () => {
    const { lessons } = await loadIncident(id);
    expect(lessons.filter((lessonId) => !findLesson(lessonId))).toEqual([]);
  });

  it('has no two pieces of evidence that would share a pin', async () => {
    const { logs, tables, plans = [] } = await loadIncident(id);
    const pins = [
      ...logs.map(logPin),
      ...tables.flatMap((table) => table.rows.map((row) => rowPin(table, row))),
      ...plans.map(planPin),
    ].map((pin) => pin.id);
    expect(pins.filter((pin, index) => pins.indexOf(pin) !== index)).toEqual([]);
  });
});

/** The impact is written by hand, so these fail when a changed scenario leaves its numbers behind. */
describe('the numbers in an impact', () => {
  const rowsOf = async (id: string, tableName: string) => {
    const { tables, impact } = await loadIncident(id);
    const { columns, rows } = required(
      tables.find(({ name }) => name === tableName),
      tableName,
    );
    const records = rows.map((row) =>
      Object.fromEntries(columns.map((column, index) => [column, row[index]])),
    );
    return { impact, records };
  };

  it('has what the customers who paid twice are owed', async () => {
    const { impact, records } = await rowsOf('charged-twice', 'charges');
    const paidAgain = records.filter(
      ({ order_id }, index) => records.findIndex((each) => each.order_id === order_id) < index,
    );
    const cents = paidAgain.reduce((sum, { amount_cents }) => sum + Number(amount_cents), 0);
    const owed = (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    expect(impact).toContain(owed);
  });

  it('has how many customers should have been on the packing list', async () => {
    const { impact, records: customers } = await rowsOf('missing-boxes', 'subscriptions');
    const { records: packed } = await rowsOf('missing-boxes', 'packing_list');
    const leftOut = customers.filter(
      ({ id, weekday, paused_until, neighborhood }) =>
        weekday === 'Thu' &&
        paused_until === null &&
        neighborhood !== 'Harbor' &&
        !packed.some(({ subscription_id }) => subscription_id === id),
    );
    expect(leftOut).toHaveLength(6);
    expect(impact).toMatch(/^Six customers/);
  });

  it('has how many boxes the website had lost, and how many were really there', async () => {
    const { impact, records: stock } = await rowsOf('full-shelves', 'stock');
    const { records: orders } = await rowsOf('full-shelves', 'orders');
    const teas = stock.map(({ tea, counted_monday, boxes_now }) => {
      const ordered = orders.filter((order) => order.tea === tea);
      const onShelf =
        Number(counted_monday) - ordered.reduce((sum, { boxes }) => sum + Number(boxes), 0);
      return { onShelf, shown: Number(boxes_now) };
    });
    const soldOut = teas.filter(({ shown }) => shown <= 0);
    const total = (counts: number[]) => counts.reduce((sum, count) => sum + count, 0);
    expect(soldOut).toHaveLength(3);
    expect(impact).toContain(
      `${total(teas.map(({ onShelf, shown }) => onShelf - shown))} boxes too few`,
    );
    expect(impact).toContain(`while ${total(soldOut.map(({ onShelf }) => onShelf))} boxes`);
  });

  it('has how long the Today page took, and how much longer than in 2023', async () => {
    const { impact, records: times } = await rowsOf('slow-today', 'today_page_times');
    const { logs } = await loadIncident('slow-today');
    const slow = logs.filter(({ level }) => level === 'warn').map(({ fields }) => fields);
    const seconds = slow.map(({ ms }) => (Number(ms) / 1000).toFixed(1)).toSorted();
    expect(new Set(slow.map(({ site }) => site)).size).toBe(4);
    expect(impact).toContain(`between ${seconds.at(0)} and ${seconds.at(-1)} seconds`);
    const atElmRoad = slow.find(({ site }) => site === 'Elm Road');
    const longer = Math.floor(Number(atElmRoad?.ms) / Number(times[0]?.ms));
    expect(impact).toContain(`${longer} times as long`);
  });

  it('has how many sessions the slow page went through', async () => {
    const { records: sites } = await rowsOf('slow-today', 'sites');
    const { explanation } = await loadIncident('slow-today');
    const sessions = Number(sites.find(({ name }) => name === 'Elm Road')?.sessions);
    expect(explanation).toContain(`${sessions.toLocaleString('en-US')} of them`);
  });

  it('has what the theater owes people who paid for nothing', async () => {
    const { impact, records: payments } = await rowsOf('empty-gift-card', 'payments');
    const { records: bookings } = await rowsOf('empty-gift-card', 'bookings');
    const forNothing = payments.filter(
      ({ id }) => !bookings.some(({ payment_id }) => payment_id === id),
    );
    const cents = forNothing.reduce((sum, { amount_cents }) => sum + Number(amount_cents), 0);
    expect(new Set(forNothing.map(({ card }) => card)).size).toBe(3);
    expect(impact).toContain(`Three customers paid a total of ${cents / 100} dollars`);
  });

  it('has how many bookings the pool refused', async () => {
    const { impact, logs } = await loadIncident('members-only-pool');
    const refused = logs.filter(({ message }) => message === 'booking refused');
    expect(refused).toHaveLength(5);
    expect(refused.every(({ fields }) => fields.member === 'no')).toBe(true);
    expect(impact).toMatch(/^Five bookings without a card/);
  });

  it('has how many orders each day lost, and how few Odile heard about', async () => {
    const { impact, records: failed } = await rowsOf('failed-orders', 'failed_orders');
    const { alert, explanation } = await loadIncident('failed-orders');
    const lostOn = (day: string) => failed.filter(({ sent_at }) => String(sent_at).startsWith(day));
    expect(lostOn('2026-12-14')).toHaveLength(4);
    expect(lostOn('2026-12-15')).toHaveLength(2);
    expect(impact).toMatch(/^Six orders .* four on Monday and two on Tuesday/);
    expect(alert.message).toMatch(/^Two customers called today .* Three others .* yesterday/);

    const { records: hours } = await rowsOf('failed-orders', 'orders_by_hour');
    const busiest = hours.toSorted((a, b) => Number(b.orders) - Number(a.orders))[0];
    expect(busiest?.failed).toBe(0);
    expect(explanation).toContain(`busiest hour had ${busiest?.orders} of them`);
  });

  it('refused orders from the signal on, even while a server was finishing another one', async () => {
    const { records: failed } = await rowsOf('failed-orders', 'failed_orders');
    const { records: servers } = await rowsOf('failed-orders', 'servers');
    const secondsAfter = (column: string) =>
      failed.map(({ order_id, sent_at, server }) => {
        const moment = servers.find((each) => each.server === server)?.[column];
        const seconds = (Date.parse(String(sent_at)) - Date.parse(String(moment))) / 1_000;
        return { order: order_id, server, seconds };
      });
    const afterSignal = secondsAfter('told_to_stop_at').map(({ seconds }) => seconds);
    expect(Math.min(...afterSignal)).toBeGreaterThan(0);
    expect(Math.max(...afterSignal)).toBeLessThan(10);

    const stillFinishing = secondsAfter('stopped_at').filter(({ seconds }) => seconds < 0);
    expect(stillFinishing).toHaveLength(1);
    const { leads } = await loadIncident('failed-orders');
    expect(leads.map(({ reply }) => reply).join('\n')).toContain(
      `${stillFinishing[0]?.server} hadn't reached it yet when it refused ${stillFinishing[0]?.order}`,
    );
  });
});
