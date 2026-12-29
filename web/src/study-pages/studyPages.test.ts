import { expect, it } from 'vitest';
import type { ItemId } from '../catalog/itemId.ts';
import { findPage, interviewMinutes } from './studyPages.ts';

it.each<[id: ItemId, page: object]>([
  ['lesson:closures', { action: 'Read', activity: 'read', href: '/lessons/closures' }],
  ['problem:connect-once', { action: 'Code', minutes: 15, href: '/problems/connect-once' }],
  ['incident:slow-today', { action: 'Investigate', activity: 'practice' }],
  ['interview:chat-app', { action: 'Design out loud', minutes: interviewMinutes }],
])('finds %s, with what somebody does there', (id, page) => {
  expect(findPage(id)).toMatchObject({ id, ...page });
});

it('finds nothing where there is no page', () => {
  expect(findPage('lesson:no-such-lesson')).toBeUndefined();
});
