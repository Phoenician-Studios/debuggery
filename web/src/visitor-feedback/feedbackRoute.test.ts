import { expect, it } from 'vitest';
import { feedbackHref, parseFeedbackRoute } from './feedbackRoute.ts';

it.each([
  ['/#/bug-hunt/pagination-gap', '/#/feedback/bug-hunt/pagination-gap'],
  ['/#/bugs?search=my-secret', '/#/feedback/bugs'],
  ['', '/#/feedback'],
  ['/#/', '/#/feedback'],
  ['/#/<script>', '/#/feedback'],
  ['/#/feedback', '/#/feedback'],
  ['/#/feedback/learn', '/#/feedback/learn'],
])('from %s the form is at %s', (from, href) => {
  expect(feedbackHref(from)).toBe(href);
});

it.each([
  ['/#/feedback', { page: null }],
  ['/#/feedback/bug-hunt/pagination-gap', { page: '/bug-hunt/pagination-gap' }],
  ['/#/feedback/<script>', { page: null }],
  ['/#/feedbacks', null],
  ['/#/learn', null],
])('reads %s as %o', (address, route) => {
  expect(parseFeedbackRoute(address)).toEqual(route);
});
