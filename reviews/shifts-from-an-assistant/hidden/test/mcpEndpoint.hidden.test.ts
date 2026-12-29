import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createMcpEndpoint } from '../src/mcpEndpoint.ts';
import { lookUpToken, openTheater } from '../support/openTheater.ts';

const address = 'https://mcp.harbor-theater.example/';
const now = () => new Date('2026-07-06T15:00:00.000Z');
const nextWeek = '2026-07-14T22:30:00.000Z';

function start() {
  const { schedule, addShift } = openTheater();
  const respond = createMcpEndpoint({ schedule, lookUpToken, now });
  async function connect(token = `mira|${address}`) {
    const client = new Client({ name: 'hidden', version: '1.0.0' });
    await client.connect(
      new StreamableHTTPClientTransport(new URL(address), {
        fetch: (url, init) => respond(new Request(url, init)),
        requestInit: { headers: { Authorization: `Bearer ${token}` } },
      }),
    );
    return client;
  }
  return { schedule, addShift, connect, respond };
}

test('a token that was issued for another service is refused', async () => {
  const { respond } = start();
  const headers = { Authorization: 'Bearer mira|https://news.harbor-theater.example/' };
  const response = await respond(new Request(address, { method: 'POST', headers }));
  assert.equal(response.status, 401);
});

test('drop_shift says that it changes something', async () => {
  const { connect } = start();
  const { tools } = await (await connect()).listTools();
  const annotationsOf = (name: string) => tools.find((tool) => tool.name === name)?.annotations;
  assert.equal(annotationsOf('find_open_shifts')?.readOnlyHint, true);
  assert.equal(annotationsOf('list_my_shifts')?.readOnlyHint, true);
  assert.notEqual(annotationsOf('take_shift')?.readOnlyHint, true);
  assert.notEqual(annotationsOf('drop_shift')?.readOnlyHint, true);
});

test('neither list of shifts has a synopsis in it', async () => {
  const { addShift, connect } = start();
  addShift('programs', nextWeek);
  addShift('bar', nextWeek, 'mira');
  const client = await connect();
  for (const [name, shift] of [
    ['find_open_shifts', /programs/],
    ['list_my_shifts', /bar/],
  ] as const) {
    const text = JSON.stringify((await client.callTool({ name })).content);
    assert.match(text, shift);
    assert.match(text, /The Last Keeper/);
    assert.doesNotMatch(text, /lighthouse keeper/);
  }
});

test('a shift that starts tomorrow morning can’t be dropped', async () => {
  const { schedule, addShift, connect } = start();
  addShift('soon', '2026-07-07T14:00:00.000Z', 'mira');
  const client = await connect();
  const { isError } = await client.callTool({ name: 'drop_shift', arguments: { shiftId: 'soon' } });
  assert.equal(isError, true);
  assert.equal(schedule.shiftsOf('mira', now()).length, 1);
});

test('two volunteers who call one after the other each act for themselves', async () => {
  const { schedule, addShift, connect } = start();
  addShift('programs', nextWeek);
  addShift('bar', nextWeek);
  const mira = await connect();
  const theo = await connect(`theo|${address}`);
  await mira.callTool({ name: 'take_shift', arguments: { shiftId: 'programs' } });
  await theo.callTool({ name: 'take_shift', arguments: { shiftId: 'bar' } });
  await theo.callTool({ name: 'drop_shift', arguments: { shiftId: 'programs' } });
  assert.deepEqual(
    schedule.shiftsOf('mira', now()).map(({ id }) => id),
    ['programs'],
  );
  assert.deepEqual(
    schedule.shiftsOf('theo', now()).map(({ id }) => id),
    ['bar'],
  );
});

test('when two volunteers want the same shift, only one of them gets it', async () => {
  const { schedule, addShift, connect } = start();
  addShift('programs', nextWeek);
  const clients = [await connect(), await connect(`theo|${address}`)];
  const take = { name: 'take_shift', arguments: { shiftId: 'programs' } };
  const results = await Promise.all(clients.map((client) => client.callTool(take)));
  assert.deepEqual(results.map(({ isError = false }) => isError).sort(), [false, true]);
  assert.equal(
    schedule.shiftsOf('mira', now()).length + schedule.shiftsOf('theo', now()).length,
    1,
  );
});

test('the model gets the reason when a shift can’t be dropped', async () => {
  const { connect } = start();
  const client = await connect();
  const result = await client.callTool({ name: 'drop_shift', arguments: { shiftId: 'nothing' } });
  assert.equal(result.isError, true);
  assert.match(JSON.stringify(result.content), /no such shift/);
});
