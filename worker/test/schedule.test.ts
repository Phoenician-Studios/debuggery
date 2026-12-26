import { env } from 'cloudflare:workers';
import { afterEach, expect, it, vi } from 'vitest';
import wranglerConfig from '../../wrangler.jsonc?raw';
import worker from '../src/index.ts';

const run = (cron: string) =>
  worker.scheduled({ scheduledTime: Date.now(), cron, noRetry: () => undefined }, env);

afterEach(() => {
  vi.restoreAllMocks();
});

it('has a job for every schedule in the settings', async () => {
  const log = vi.spyOn(console, 'log').mockImplementation(() => undefined);
  const [, list = ''] = /"crons": \[([^\]]*)\]/.exec(wranglerConfig) ?? [];
  const schedules = [...list.matchAll(/"([^"]+)"/g)].map(([, cron = '']) => cron);
  for (const cron of schedules) await run(cron);

  const events = log.mock.calls.map(([line]) => JSON.parse(String(line)).event);
  expect(events).toEqual(['clean-up', 'inbox-notice']);
});

it('fails loudly for a schedule that has no job', async () => {
  await expect(run('0 0 1 1 *')).rejects.toThrow('Nothing runs on the schedule "0 0 1 1 *"');
});
