import { env, exports } from 'cloudflare:workers';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { supportTicketListSchema } from '../../shared/adminSupportTickets.ts';
import { sentTicketSchema } from '../../shared/supportTicket.ts';
import { askAsAdmin, site } from './askAsAdmin.ts';

const email = 'sam@example.com';
const message = 'My progress is gone since this morning';
const ticket = { email, message, page: '/progress' };

let visitors = 0;
/** Each call comes from an address of its own, unless the test names one. */
const send = (body: unknown, headers: Record<string, string> = {}) =>
  exports.default.fetch(
    new Request(`${site}/api/support-tickets`, {
      method: 'POST',
      headers: { Origin: site, 'CF-Connecting-IP': `203.0.113.${(visitors += 1)}`, ...headers },
      body: JSON.stringify(body),
    }),
  );

async function readTickets() {
  const response = await askAsAdmin('/api/admin/support-tickets');
  expect(response.status).toBe(200);
  return supportTicketListSchema.parse(await response.json()).tickets;
}

let logs: ReturnType<typeof vi.spyOn>[];

beforeEach(async () => {
  logs = (['log', 'error'] as const).map((level) =>
    vi.spyOn(console, level).mockImplementation(() => undefined),
  );
  await env.DB.prepare('DELETE FROM support_tickets').run();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('POST /api/support-tickets', () => {
  it('gives the player a number, and an admin the ticket with the same one', async () => {
    const response = await send(ticket);
    expect(response.status).toBe(201);
    const { number } = sentTicketSchema.parse(await response.json());

    expect(number).toMatch(/^[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/);
    const [saved, ...others] = await readTickets();
    expect(others).toEqual([]);
    expect(saved).toEqual({
      ...ticket,
      number,
      state: 'open',
      sentAt: expect.stringMatching(/^\d{4}-.*Z$/),
      lastMessageAt: saved?.sentAt,
    });
  });

  it.each([
    ['no address', { ...ticket, email: ' ' }],
    ['something that isn’t an address', { ...ticket, email: 'sam at example.com' }],
    // An answer has the address in its header, where a second line could be an instruction.
    ['a second line in the address', { ...ticket, email: 'sam@example.com\nBcc: b@example.com' }],
    ['an address that is too long', { ...ticket, email: `${'a'.repeat(243)}@example.com` }],
    ['nothing written', { ...ticket, message: ' \n ' }],
    ['a message that is too long', { ...ticket, message: 'a'.repeat(2001) }],
    ['a page that is not an address here', { ...ticket, page: 'https://example.com' }],
  ])('turns down %s', async (_what, body) => {
    expect((await send(body)).status).toBe(400);
    expect(await readTickets()).toEqual([]);
  });

  it('takes the spaces around the address and the message off', async () => {
    await send({ email: ` ${email} \n`, message: `\n${message} `, page: null });

    expect(await readTickets()).toMatchObject([{ email, message, page: null }]);
  });

  it('turns down a request from another site', async () => {
    expect((await send(ticket, { Origin: 'https://example.com' })).status).toBe(403);
    expect(await readTickets()).toEqual([]);
  });

  it('takes two a minute from one address, and still listens to everyone else', async () => {
    const flooder = { 'CF-Connecting-IP': '198.51.100.8' };
    const statuses = [];
    for (let sent = 0; sent < 3; sent += 1) statuses.push((await send(ticket, flooder)).status);

    expect(statuses).toEqual([201, 201, 429]);
    expect((await send(ticket)).status).toBe(201);
  });

  it('takes 200 a day from everyone together', async () => {
    const insert = env.DB.prepare(
      `INSERT INTO support_tickets (number, email, message, sent_at, last_message_at)
       VALUES (?1, 'a@example.com', 'Hi', ?2, ?2)`,
    );
    const now = new Date().toISOString();
    await env.DB.batch(Array.from({ length: 200 }, (_, index) => insert.bind(`${index}`, now)));
    const response = await send(ticket);

    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ error: 'full-today' });

    // Yesterday's don't count.
    await env.DB.exec("UPDATE support_tickets SET sent_at = '2020-01-01' WHERE number = '0'");
    expect((await send(ticket)).status).toBe(201);
  });

  it('draws another number when the first one is taken', async () => {
    const draw = vi.spyOn(crypto, 'getRandomValues');
    const always = (byte: number) => (bytes: ArrayBufferView | null) => {
      if (bytes instanceof Uint8Array) bytes.fill(byte);
      return bytes;
    };
    draw.mockImplementationOnce(always(1) as typeof crypto.getRandomValues);
    await send(ticket);
    draw.mockImplementationOnce(always(1) as typeof crypto.getRandomValues);
    const response = await send(ticket);

    expect(response.status).toBe(201);
    const numbers = (await readTickets()).map(({ number }) => number);
    expect(numbers).toContain('1111-1111');
    expect(new Set(numbers).size).toBe(2);
  });
});

describe('GET /api/admin/support-tickets', () => {
  const add = (number: string, state: string, sentAt: string) =>
    env.DB.prepare(
      `INSERT INTO support_tickets (number, email, message, state, sent_at, last_message_at)
       VALUES (?1, 'a@example.com', 'Hi', ?2, ?3, ?3)`,
    ).bind(number, state, sentAt);
  const minute = (count: number) => new Date(Date.UTC(2026, 11, 28, 0, count)).toISOString();

  it('lists the newest first', async () => {
    await env.DB.batch([
      add('second', 'open', minute(2)),
      add('third', 'closed', minute(3)),
      add('first', 'open', minute(1)),
    ]);

    const numbers = (await readTickets()).map(({ number }) => number);
    expect(numbers).toEqual(['third', 'second', 'first']);
  });

  it('leaves out the oldest when there are too many, but never for the ones we’ve dealt with', async () => {
    const counts = Array.from({ length: 201 }, (_, count) => count);
    await env.DB.batch([
      ...counts.map((count) => add(`open ${count}`, 'open', minute(count))),
      ...counts.map((count) =>
        add(`done ${count}`, count % 2 ? 'answered' : 'closed', minute(1000 + count)),
      ),
    ]);

    const tickets = await readTickets();
    const open = tickets.filter(({ state }) => state === 'open').map(({ number }) => number);
    expect(tickets).toHaveLength(400);
    expect(open[0]).toBe('open 200');
    expect(open.at(-1)).toBe('open 1');
  });
});

describe('POST /api/admin/support-tickets/state', () => {
  const change = (body: unknown) =>
    askAsAdmin('/api/admin/support-tickets/state', { method: 'POST', body: JSON.stringify(body) });

  it('moves a ticket on and back, and changes nothing else about it', async () => {
    await send(ticket);
    await send({ ...ticket, message: 'Somebody else' });
    const [other, before] = await readTickets();

    for (const state of ['answered', 'closed', 'open']) {
      expect((await change({ number: before?.number, state })).status).toBe(204);
      expect(await readTickets()).toEqual([other, { ...before, state }]);
    }
  });

  it('says so when the ticket has been deleted', async () => {
    expect((await change({ number: 'K7M2-9QXP', state: 'closed' })).status).toBe(410);
  });

  it.each([{ number: 'K7M2-9QXP' }, { state: 'open' }, { number: 'K7M2-9QXP', state: 'lost' }])(
    'turns down %j',
    async (body) => {
      expect((await change(body)).status).toBe(400);
    },
  );
});

it('never logs who wrote, what they wrote or the ticket’s number', async () => {
  const address = { 'CF-Connecting-IP': '198.51.100.7' };
  const response = await send(ticket, address);
  const { number } = sentTicketSchema.parse(await response.json());
  await askAsAdmin('/api/admin/support-tickets/state', {
    method: 'POST',
    body: JSON.stringify({ number, state: 'closed' }),
  });
  await send({ ...ticket, page: 'nowhere' }, address);
  await env.DB.exec('ALTER TABLE support_tickets RENAME TO tickets_away');
  try {
    await send(ticket);
  } finally {
    await env.DB.exec('ALTER TABLE tickets_away RENAME TO support_tickets');
  }

  const lines = JSON.stringify(logs.map((log) => log.mock.calls));
  for (const status of [201, 204, 400, 500]) expect(lines).toContain(`"status\\":${status}`);
  for (const secret of [email, message, number, '198.51.100.7'])
    expect(lines).not.toContain(secret);
});
