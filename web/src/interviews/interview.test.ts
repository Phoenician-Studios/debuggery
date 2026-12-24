import { describe, expect, it } from 'vitest';
import { blueprints } from '../blueprints/catalog.ts';
import { findLesson } from '../lessons/catalog.ts';
import { parsePracticeRoute } from '../practice/practiceRoute.ts';
import { chatApp } from './chat-app/chatApp.ts';
import { interviews } from './catalog.ts';
import { minutesOf, stepNumbers } from './interview.ts';
import { newsFeed } from './news-feed/newsFeed.ts';
import { rateLimiter } from './rate-limiter/rateLimiter.ts';

describe.each([rateLimiter, newsFeed, chatApp])('$title', (interview) => {
  const steps = stepNumbers.map((step) => interview.steps[step]);
  const points = steps.flatMap((step) => step.points);

  it('is in the catalog, and fits in 45 minutes', () => {
    expect(interviews.map(({ id }) => id)).toContain(interview.id);
    expect(minutesOf(interview)).toBe(45);
  });

  it('gives every point an id of its own', () => {
    expect(new Set(points.map(({ id }) => id)).size).toBe(points.length);
  });

  it('sends people to lessons and labs that exist, by their own names', () => {
    for (const { practice } of points) {
      const route = parsePracticeRoute(practice.href);
      if (route?.screen === 'lesson') {
        expect(practice.name).toBe(findLesson(route.lessonId)?.title);
      } else {
        const lab = blueprints.find(({ id }) => practice.href.endsWith(`/${id}`));
        expect(practice.name).toBe(`Lab: ${lab?.title}`);
      }
    }
  });

  it('has follow-ups for every step, and another good choice where the design is decided', () => {
    expect(steps.every(({ followUps }) => followUps.length > 0)).toBe(true);
    expect(interview.steps[4].alternative).toBeDefined();
    expect(interview.steps[5].alternative).toBeDefined();
  });
});
