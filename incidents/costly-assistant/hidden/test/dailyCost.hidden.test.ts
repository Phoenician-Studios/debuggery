import assert from 'node:assert/strict';
import { test } from 'node:test';
import { runOneWeek } from '../scenario/oneWeek.ts';
import { dailyUsage } from '../src/usageReport.ts';
import { openTestFerries } from '../support/testFerries.ts';

test('in a replay of the week, both Wednesdays cost about the same', async () => {
  const { db } = await runOneWeek();
  const costs = new Map(dailyUsage(db).map(({ day, cost_usd }) => [day, Number(cost_usd)]));
  const before = costs.get('2026-11-11') ?? 0;
  const after = costs.get('2026-11-18') ?? Infinity;
  assert.ok(after < 1.25 * before, `$${after} is a lot more than $${before}`);
});

test('the model still knows what time it is', async () => {
  const { provider, startAssistant } = openTestFerries('2026-11-19T09:25:40Z');
  await startAssistant().respond('C-1', 'When is the next ferry?');
  assert.match(JSON.stringify(provider.requests), /2026-11-19T09:25/);
});

test('the model still knows how a long conversation started', async () => {
  const { provider, startAssistant } = openTestFerries();
  const assistant = startAssistant();
  await assistant.respond('C-1', 'I am in a wheelchair. Can I get on the ferry to Skell?');
  for (let question = 2; question <= 6; question += 1) {
    await assistant.respond('C-1', `Question ${question}`);
  }
  assert.match(JSON.stringify(provider.requests.at(-1)?.messages), /wheelchair/);
});

test('a long response still fits', async () => {
  const { provider, startAssistant } = openTestFerries();
  await startAssistant().respond('C-1', 'What should I know before I bring my van?');
  assert.ok((provider.requests[0]?.maxOutputTokens ?? 0) >= 250);
});
