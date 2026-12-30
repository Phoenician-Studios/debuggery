import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dailyUsage } from '../src/usageReport.ts';
import { openTestFerries } from '../support/testFerries.ts';

test('sends the whole conversation with every question', async () => {
  const { provider, startAssistant } = openTestFerries();
  const assistant = startAssistant();
  await assistant.respond('c-1', 'Can I bring a bicycle?');
  await assistant.respond('c-1', 'And a dog?');
  const [, second] = provider.requests;
  assert.deepEqual(
    second?.messages.map(({ role }) => role),
    ['user', 'assistant', 'user'],
  );
});

test('knows the prices, the timetable and what time it is', async () => {
  const { provider, startAssistant } = openTestFerries('2026-11-17T18:40:12Z');
  await startAssistant().respond('c-1', 'When is the next ferry to Skell?');
  const sent = JSON.stringify(provider.requests[0]);
  assert.match(sent, /28 dollars for a car/);
  assert.match(sent, /Tuesday 19:00 Port Merrin to Skell, arrives 20:10/);
  assert.match(sent, /2026-11-17T18:40/);
});

test('has room for a long response', async () => {
  const { provider, startAssistant } = openTestFerries();
  provider.nextLength = 300;
  await startAssistant().respond('c-1', 'What should I know before I bring my van?');
  assert.equal(provider.requests[0]?.maxOutputTokens, 400);
});

test('adds up what a day cost', async () => {
  const { db, provider, startAssistant } = openTestFerries();
  provider.nextLength = 200;
  const assistant = startAssistant();
  for (const conversation of ['c-1', 'c-2', 'c-3', 'c-4', 'c-5']) {
    await assistant.respond(conversation, 'Can I bring a bicycle?');
  }
  const [day] = dailyUsage(db);
  assert.equal(day?.conversations, 5);
  assert.equal(day?.input_millions, 0.04);
  assert.equal(day?.output_millions, 0.001);
});
