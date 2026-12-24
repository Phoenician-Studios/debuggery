import { saveSession } from '../blueprints/lab/savedSession.ts';
import { newSession } from '../blueprints/lab/session.ts';
import { ticketSaleFormat } from '../blueprints/ticket-sale/sessionFormat.ts';
import { expect, it } from 'vitest';
import { blueprints } from '../blueprints/catalog.ts';
import { saveSolvedBlueprint } from '../blueprints/solved.ts';
import { levels } from '../bug-hunt/catalog.ts';
import { inMemoryStore, persistBestScores } from '../bug-hunt/progress.ts';
import { emptyCaseFile, saveCaseFile } from '../incidents/caseFile.ts';
import { incidents } from '../incidents/catalog.ts';
import { loadIncident } from '../incidents/loadIncident.ts';
import { noAnswers, saveAnswers } from '../interviews/answers.ts';
import { interviews } from '../interviews/catalog.ts';
import { stepNumbers } from '../interviews/interview.ts';
import { lessons } from '../lessons/catalog.ts';
import { markRead } from '../lessons/readLessons.ts';
import { problems } from '../problems/catalog.ts';
import { saveDraft, saveSolved } from '../problems/notebook.ts';
import { reviews } from '../reviews/catalog.ts';
import { newDraft } from '../reviews/draft.ts';
import { loadReview } from '../reviews/loadReview.ts';
import { saveDraft as saveReviewDraft } from '../reviews/savedReviews.ts';
import { required } from '../test/required.ts';
import { overviewOf, type Activity } from './activities.ts';

const doneIn = ({ parts }: Activity) => parts.filter(({ isDone }) => isDone).map(({ id }) => id);
const problem = required(problems[3], 'a problem');

it('starts with nothing done and something to do in every part', () => {
  const { unfinished, practice, reading } = overviewOf(inMemoryStore());
  expect(unfinished).toEqual([]);
  expect(practice.map(({ title, parts }) => [title, parts.length])).toEqual([
    ['Bug Hunt', levels.length],
    ['Incidents', incidents.length],
    ['Code review', reviews.length],
    ['Problems', problems.length],
    ['Labs', blueprints.length],
  ]);
  for (const activity of [...practice, reading]) {
    expect(doneIn(activity)).toEqual([]);
    expect(activity.next).toBeDefined();
  }
});

it('counts each kind of progress where it belongs', () => {
  const store = inMemoryStore();
  const idOf = (items: readonly { id: string }[]) => required(items[0], 'one of each').id;
  const [level, incident, review] = [idOf(levels), idOf(incidents), idOf(reviews)];
  const lesson = idOf(lessons);
  const labs = blueprints.map(({ id }) => id);
  // A score from a Level that has since been removed counts for nothing.
  persistBestScores(store, { [level]: 60, [incident]: 90, [review]: 1, 'long-gone': 100 });
  saveSolved(store, problem.id);
  labs.forEach((id) => saveSolvedBlueprint(store, id));
  markRead(store, lesson, true);

  const { practice, reading } = overviewOf(store);
  expect(practice.map(doneIn)).toEqual([[level], [incident], [review], [problem.id], labs]);
  expect(doneIn(reading)).toEqual([lesson]);
  expect(practice.find(({ title }) => title === 'Labs')?.next).toBeUndefined();
});

it('lists a Problem as unfinished until it is solved', () => {
  const store = inMemoryStore();
  saveDraft(store, problem.id, '// half done');
  expect(overviewOf(store).unfinished.map(({ title }) => title)).toEqual([problem.title]);
  saveSolved(store, problem.id);
  expect(overviewOf(store).unfinished).toEqual([]);
});

it('lists an incident as unfinished until it is resolved', async () => {
  const store = inMemoryStore();
  const incident = await loadIncident(required(incidents[0], 'an incident').id);
  saveCaseFile(store, incident, emptyCaseFile);
  expect(overviewOf(store).unfinished).toEqual([]);
  saveCaseFile(store, incident, { actions: [{ type: 'open-hint' }], notes: '' });
  expect(overviewOf(store).unfinished.map(({ title }) => title)).toEqual([incident.title]);
  persistBestScores(store, { [incident.id]: 100 });
  expect(overviewOf(store).unfinished).toEqual([]);
});

it('lists a code review as unfinished until it is sent', async () => {
  const store = inMemoryStore();
  const review = await loadReview(required(reviews[0], 'a review').id);
  const comment = { line: { file: 'a.ts', line: 1 }, kind: 'taste', note: '' } as const;
  saveReviewDraft(store, review, newDraft(false));
  expect(overviewOf(store).unfinished).toEqual([]);
  saveReviewDraft(store, review, { ...newDraft(false), comments: [comment] });
  expect(overviewOf(store).unfinished.map(({ title }) => title)).toEqual([review.title]);
  persistBestScores(store, { [review.id]: 80 });
  expect(overviewOf(store).unfinished).toEqual([]);
});

it('lists a lab as unfinished from its first Run until it is solved', () => {
  const store = inMemoryStore();
  const lab = required(blueprints[0], 'a lab');
  saveSession(store, ticketSaleFormat, newSession(ticketSaleFormat.firstDesign));
  expect(overviewOf(store).unfinished).toEqual([]);
  saveSession(store, ticketSaleFormat, {
    ...newSession(ticketSaleFormat.firstDesign),
    runs: [
      {
        number: 1,
        design: ticketSaleFormat.firstDesign,
        rush: 'first',
        guess: null,
        result: { targets: [], answeredWithin: 10 },
      },
    ],
  });
  expect(overviewOf(store).unfinished.map(({ title }) => title)).toEqual([lab.title]);
  saveSolvedBlueprint(store, lab.id);
  expect(overviewOf(store).unfinished).toEqual([]);
});

it('sends someone on to Java once the first galaxy is done', () => {
  const store = inMemoryStore();
  const [java, others] = [true, false].map((isJava) =>
    levels.filter(({ language }) => (language === 'java') === isJava),
  );
  persistBestScores(store, Object.fromEntries((others ?? []).map(({ id }) => [id, 50])));
  const bugHunt = required(overviewOf(store).practice[0], 'Bug Hunt');
  expect(java?.map(({ title }) => title)).toContain(bugHunt.next?.title);
});

it('lists an interview as unfinished from the first answer until every step is compared', () => {
  const store = inMemoryStore();
  const { id, title } = required(interviews[0], 'an interview');
  saveAnswers(store, id, noAnswers);
  expect(overviewOf(store).unfinished).toEqual([]);
  saveAnswers(store, id, { ...noAnswers, texts: { 1: 'Posts' } });
  expect(overviewOf(store).unfinished.map((each) => each.title)).toEqual([title]);
  saveAnswers(store, id, { ...noAnswers, compared: [...stepNumbers] });
  expect(overviewOf(store).unfinished).toEqual([]);
});
