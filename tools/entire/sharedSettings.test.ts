import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { z } from 'zod';

const settingsFile = new URL('../../.entire/settings.json', import.meta.url);

const sharedSettings = z
  .object({
    telemetry: z.boolean(),
    disable_session_intent: z.boolean(),
    strategy_options: z.object({ push_sessions: z.boolean() }),
    redaction: z.object({
      drop_images: z.boolean(),
      pii: z.object({ enabled: z.boolean(), email: z.boolean() }),
    }),
  })
  .parse(JSON.parse(readFileSync(settingsFile, 'utf8')));

// This repo is public. Without these, Entire pushes full transcripts here with the next git push.
it('never uploads recorded sessions from the shared settings', () => {
  expect(sharedSettings.strategy_options.push_sessions).toBe(false);
});

it('sends nothing about a session to Entire', () => {
  expect(sharedSettings.telemetry).toBe(false);
  expect(sharedSettings.disable_session_intent).toBe(true);
});

it('leaves pasted images and email addresses out of recordings', () => {
  expect(sharedSettings.redaction.drop_images).toBe(true);
  expect(sharedSettings.redaction.pii).toEqual({ enabled: true, email: true });
});
