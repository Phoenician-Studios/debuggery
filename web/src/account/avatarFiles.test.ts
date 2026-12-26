import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { avatarIds } from '../../../shared/profile.ts';

it.each(avatarIds)('has a picture for %s', (id) => {
  expect(existsSync(new URL(`../../public/avatars/${id}.svg`, import.meta.url))).toBe(true);
});
