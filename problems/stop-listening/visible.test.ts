import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAnnouncer } from './solution.ts';

test('everyone listening hears an announcement, in order', () => {
  const heard: string[] = [];
  const station = createAnnouncer();
  station.listen((message) => heard.push(`banner: ${message}`));
  station.listen((message) => heard.push(`log: ${message}`));
  station.announce('Platform 4');
  assert.deepEqual(heard, ['banner: Platform 4', 'log: Platform 4']);
});

test('after stopping, a listener hears nothing more', () => {
  const heard: string[] = [];
  const station = createAnnouncer();
  const stop = station.listen((message) => heard.push(message));
  station.announce('Platform 4');
  stop();
  station.announce('Platform 5');
  assert.deepEqual(heard, ['Platform 4']);
});
