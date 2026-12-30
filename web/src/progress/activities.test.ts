import { interviewHref, interviewPracticeHref } from '../addresses/hrefs.ts';
import { saveSession } from '../blueprints/lab/savedSession.ts';
import { newSession } from '../blueprints/lab/session.ts';
import { ticketSaleFormat } from '../blueprints/ticket-sale/sessionFormat.ts';
import { expect, it } from 'vitest';
import { blueprints } from '../catalog/blueprints.ts';
import { saveSolvedBlueprint } from '../blueprints/solved.ts';
import { levels } from '../catalog/levels.ts';
import { inMemoryStore } from '../storage/store.ts';
import { persistBestScores } from '../best-scores/bestScores.ts';
import { emptyCaseFile, saveCaseFile } from '../incidents/caseFile.ts';
import { incidents } from '../catalog/incidents.ts';
import { loadIncident } from '../incidents/loadIncident.ts';
import { noAnswers, saveAnswers } from '../interviews/answers.ts';
import { interviews } from '../catalog/interviews.ts';
import { stepNumbers } from '../interviews/interview.ts';
import { lessons } from '../catalog/lessons.ts';
import { markRead } from '../lesson-links/readLessons.ts';
import { problems } from '../catalog/problems.ts';
import { saveDraft, saveSolved } from '../problem-notebook/notebook.ts';
import { reviews } from '../catalog/reviews.ts';
import { newDraft } from '../reviews/draft.ts';
import { loadReview } from '../reviews/loadReview.ts';
import { saveDraft as saveReviewDraft } from '../reviews/savedReviews.ts';
import { required } from '../test/required.ts';
import { overviewOf, type Activity } from './activities.ts';

const doneIn = ({ parts }: Activity) => parts.filter(({ isDone }) => isDone).map(({ id }) => id);
/** The titles of everything that was started and left, whichever activity it's in. */
const halfDoneIn = (store: Parameters<typeof overviewOf>[0]) =>
  overviewOf(store).practice.flatMap(({ halfDone }) => halfDone.map(({ title }) => title));
const problem = required(problems[3], 'a problem');

it('starts with nothing done and something to do in every part', () => {
  const store = inMemoryStore();
  const { practice, reading } = overviewOf(store);
  expect(halfDoneIn(store)).toEqual([]);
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

it('says what the things in each activity are called', () => {
  const { practice, reading } = overviewOf(inMemoryStore());
  expect([...practice, reading].map(({ plural }) => plural)).toEqual([
    'bugs',
    'incidents',
    'code reviews',
    'problems',
    'labs',
    'lessons',
  ]);
});

it('adds up everything there is to solve and to read', () => {
  const store = inMemoryStore();
  const idOf = (items: readonly { id: string }[]) => required(items[0], 'one of each').id;
  persistBestScores(store, { [idOf(levels)]: 60, [idOf(incidents)]: 90, 'long-gone': 100 });
  blueprints.forEach(({ id }) => saveSolvedBlueprint(store, id));
  markRead(store, idOf(lessons), true);

  const { totals } = overviewOf(store);
  const everything = [levels, incidents, reviews, problems, blueprints];
  expect(totals.practice.done).toBe(2 + blueprints.length);
  expect(totals.practice.total).toBe(everything.reduce((sum, { length }) => sum + length, 0));
  expect(totals.practice.shares.map(({ name }) => name)).toEqual([
    'Easy',
    'Medium',
    'Hard',
    'Labs',
  ]);
  expect(totals.practice.shares.at(-1)).toEqual({
    name: 'Labs',
    done: blueprints.length,
    total: blueprints.length,
  });
  expect(totals.reading).toEqual({ done: 1, total: lessons.length });
});

it('splits each activity by difficulty, and leaves the labs whole', () => {
  const store = inMemoryStore();
  const easy = required(
    levels.find(({ difficulty }) => difficulty === 'easy'),
    'an easy Level',
  );
  persistBestScores(store, { [easy.id]: 60 });
  const { practice } = overviewOf(store);
  const sharesOf = (title: string) =>
    required(
      practice.find((activity) => activity.title === title),
      title,
    ).shares;
  expect(sharesOf('Bug Hunt').map(({ name, done }) => [name, done])).toEqual([
    ['Easy', 1],
    ['Medium', 0],
    ['Hard', 0],
  ]);
  expect(sharesOf('Labs')).toEqual([{ name: 'Labs', done: 0, total: blueprints.length }]);
});

it('says where each half-done thing belongs', () => {
  const store = inMemoryStore();
  saveDraft(store, problem.id, '// half done');
  const { practice } = overviewOf(store);
  expect(
    practice.map(({ title, halfDone }) => [title, halfDone.map((each) => each.title)]),
  ).toEqual(
    expect.arrayContaining([
      ['Problems', [problem.title]],
      ['Bug Hunt', []],
      ['Labs', []],
    ]),
  );
});

it('lists whatever has something half done first, then the rest as the menu has them', () => {
  const store = inMemoryStore();
  saveDraft(store, problem.id, '// half done');
  expect(overviewOf(store).practice.map(({ title }) => title)).toEqual([
    'Problems',
    'Bug Hunt',
    'Incidents',
    'Code review',
    'Labs',
  ]);
});

it('moves what is all done to the end of the list', () => {
  const store = inMemoryStore();
  persistBestScores(store, Object.fromEntries(reviews.map(({ id }) => [id, 80])));
  expect(overviewOf(store).practice.map(({ title }) => title)).toEqual([
    'Bug Hunt',
    'Incidents',
    'Problems',
    'Labs',
    'Code review',
  ]);
});

it('lists a Problem as unfinished until it is solved', () => {
  const store = inMemoryStore();
  saveDraft(store, problem.id, '// half done');
  expect(halfDoneIn(store)).toEqual([problem.title]);
  saveSolved(store, problem.id);
  expect(halfDoneIn(store)).toEqual([]);
});

it('lists an incident as unfinished until it is resolved', async () => {
  const store = inMemoryStore();
  const incident = await loadIncident(required(incidents[0], 'an incident').id);
  saveCaseFile(store, incident, emptyCaseFile);
  expect(halfDoneIn(store)).toEqual([]);
  saveCaseFile(store, incident, { actions: [{ type: 'open-hint' }], notes: '' });
  expect(halfDoneIn(store)).toEqual([incident.title]);
  persistBestScores(store, { [incident.id]: 100 });
  expect(halfDoneIn(store)).toEqual([]);
});

it('lists a code review as unfinished until it is sent', async () => {
  const store = inMemoryStore();
  const review = await loadReview(required(reviews[0], 'a review').id);
  const comment = { line: { file: 'a.ts', line: 1 }, kind: 'taste', note: '' } as const;
  saveReviewDraft(store, review, newDraft(false));
  expect(halfDoneIn(store)).toEqual([]);
  saveReviewDraft(store, review, { ...newDraft(false), comments: [comment] });
  expect(halfDoneIn(store)).toEqual([review.title]);
  persistBestScores(store, { [review.id]: 80 });
  expect(halfDoneIn(store)).toEqual([]);
});

it('lists a lab as unfinished from its first Run until it is solved', () => {
  const store = inMemoryStore();
  const lab = required(blueprints[0], 'a lab');
  saveSession(store, ticketSaleFormat, newSession(ticketSaleFormat.firstDesign));
  expect(halfDoneIn(store)).toEqual([]);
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
  expect(halfDoneIn(store)).toEqual([lab.title]);
  saveSolvedBlueprint(store, lab.id);
  expect(halfDoneIn(store)).toEqual([]);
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

it('lists Interview practice while an interview is half done, and counts nothing for it', () => {
  const store = inMemoryStore();
  const { id, title } = required(interviews[0], 'an interview');
  saveAnswers(store, id, { ...noAnswers, texts: { 1: 'Posts' } });
  expect(overviewOf(store).practice[0]).toEqual({
    title: 'Interview practice',
    href: interviewPracticeHref,
    done: 'solved',
    plural: 'interviews',
    icon: 'interviews',
    parts: [],
    shares: [],
    halfDone: [{ title, href: interviewHref(id) }],
    next: undefined,
  });
});

it('lists an interview as unfinished from the first answer until every step is compared', () => {
  const store = inMemoryStore();
  const { id, title } = required(interviews[0], 'an interview');
  saveAnswers(store, id, noAnswers);
  expect(halfDoneIn(store)).toEqual([]);
  saveAnswers(store, id, { ...noAnswers, texts: { 1: 'Posts' } });
  expect(halfDoneIn(store)).toEqual([title]);
  saveAnswers(store, id, { ...noAnswers, compared: [...stepNumbers] });
  expect(halfDoneIn(store)).toEqual([]);
});
