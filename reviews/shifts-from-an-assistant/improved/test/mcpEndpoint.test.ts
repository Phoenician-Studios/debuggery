import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { createMcpEndpoint } from '../src/mcpEndpoint.ts';
import { lookUpToken, openTheater } from '../support/openTheater.ts';

const address = 'https://mcp.harbor-theater.example/';
const now = () => new Date('2026-05-04T16:00:00.000Z');
const friday = '2026-05-08T22:30:00.000Z';

function start() {
  const { schedule, addShift } = openTheater();
  const respond = createMcpEndpoint({ schedule, lookUpToken, now });

  /** Calls a tool like an AI application does, but without a network. */
  async function callTool(volunteer: string, name: string, shiftId?: string) {
    const client = new Client({ name: 'test', version: '1.0.0' });
    await client.connect(
      new StreamableHTTPClientTransport(new URL(address), {
        fetch: (url, init) => respond(new Request(url, init)),
        requestInit: { headers: { Authorization: `Bearer ${volunteer}|${address}` } },
      }),
    );
    const { content, isError = false } = await client.callTool({ name, arguments: { shiftId } });
    await client.close();
    return { isError, text: JSON.stringify(content) };
  }
  return { schedule, addShift, respond, callTool };
}

test('lists the open shifts of the next four weeks', async () => {
  const { addShift, callTool } = start();
  addShift('open', friday);
  addShift('taken', friday, 'ben');
  addShift('in-june', '2026-06-05T22:30:00.000Z');
  const { text } = await callTool('ana', 'find_open_shifts');
  assert.match(text, /open/);
  assert.doesNotMatch(text, /taken|in-june/);
});

test('lists the shifts that a volunteer has taken', async () => {
  const { addShift, callTool } = start();
  addShift('mine', friday, 'ana');
  addShift('taken', friday, 'ben');
  addShift('in-april', '2026-04-10T22:30:00.000Z', 'ana');
  const { text } = await callTool('ana', 'list_my_shifts');
  assert.match(text, /mine/);
  assert.doesNotMatch(text, /taken|in-april/);
});

test('a volunteer can take an open shift', async () => {
  const { schedule, addShift, callTool } = start();
  addShift('coats', friday);
  await callTool('ana', 'take_shift', 'coats');
  assert.equal(schedule.shiftsOf('ana', now()).length, 1);
});

test('a shift can only be taken once', async () => {
  const { schedule, addShift, callTool } = start();
  addShift('coats', friday, 'ben');
  assert.equal((await callTool('ana', 'take_shift', 'coats')).isError, true);
  assert.equal(schedule.shiftsOf('ben', now()).length, 1);
});

test('volunteers can drop their own shifts and nobody else’s', async () => {
  const { schedule, addShift, callTool } = start();
  addShift('coats', friday, 'ana');
  addShift('tickets', friday, 'ben');
  await callTool('ana', 'drop_shift', 'coats');
  await callTool('ana', 'drop_shift', 'tickets');
  assert.equal(schedule.shiftsOf('ana', now()).length, 0);
  assert.equal(schedule.shiftsOf('ben', now()).length, 1);
});

test('a shift that starts within 24 hours can’t be dropped', async () => {
  const { schedule, addShift, callTool } = start();
  addShift('tomorrow-morning', '2026-05-05T14:00:00.000Z', 'ana');
  assert.equal((await callTool('ana', 'drop_shift', 'tomorrow-morning')).isError, true);
  assert.equal(schedule.shiftsOf('ana', now()).length, 1);
});

test('nobody gets in without a valid token for this server', async () => {
  const { respond } = start();
  const forTheNewsletter = 'Bearer ana|https://news.harbor-theater.example/';
  for (const Authorization of ['', 'Bearer expired', forTheNewsletter]) {
    const request = new Request(address, { method: 'POST', headers: { Authorization } });
    const response = await respond(request);
    assert.equal(response.status, 401);
  }
});
