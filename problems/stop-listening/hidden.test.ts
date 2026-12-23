import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAnnouncer } from './solution.ts';

test('an announcement with nobody listening is fine', () => {
  createAnnouncer().announce('Hello?');
});

test("a listener that stops itself doesn't make the next one miss out", () => {
  const heard: string[] = [];
  const station = createAnnouncer();
  const stop = station.listen(() => {
    heard.push('once');
    stop();
  });
  station.listen(() => heard.push('always'));
  station.announce('First');
  station.announce('Second');
  assert.deepEqual(heard, ['once', 'always', 'always']);
});

test('a listener removed during an announcement still hears that one', () => {
  const heard: string[] = [];
  const station = createAnnouncer();
  station.listen(() => stopLog());
  const stopLog = station.listen((message) => heard.push(message));
  station.announce('First');
  station.announce('Second');
  assert.deepEqual(heard, ['First']);
});

test('stopping twice only removes one listener', () => {
  const heard: string[] = [];
  const station = createAnnouncer();
  const stop = station.listen(() => heard.push('banner'));
  station.listen(() => heard.push('log'));
  stop();
  stop();
  station.announce('Platform 4');
  assert.deepEqual(heard, ['log']);
});

test('the same function added twice is two listeners', () => {
  let count = 0;
  const listener = () => {
    count += 1;
  };
  const station = createAnnouncer();
  const stop = station.listen(listener);
  station.listen(listener);
  station.announce('Platform 4');
  assert.equal(count, 2);
  stop();
  station.announce('Platform 5');
  assert.equal(count, 3);
});

test('a listener added during an announcement waits for the next one', () => {
  const heard: string[] = [];
  const station = createAnnouncer();
  const stop = station.listen(() => {
    stop();
    station.listen((message) => heard.push(message));
  });
  station.announce('First');
  assert.deepEqual(heard, []);
  station.announce('Second');
  assert.deepEqual(heard, ['Second']);
});

test("stations don't share their listeners", () => {
  const heard: string[] = [];
  createAnnouncer().listen((message) => heard.push(message));
  createAnnouncer().announce('Platform 4');
  assert.deepEqual(heard, []);
});
