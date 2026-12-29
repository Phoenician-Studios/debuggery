// @vitest-environment jsdom
import { StrictMode } from 'react';
import type { Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { currentAddress } from './addresses/currentAddress.ts';
import { App } from './App.tsx';
import { persistBestScores, practicedScore } from './best-scores/bestScores.ts';
import { loadSession, saveSession } from './blueprints/lab/savedSession.ts';
import type { Session } from './blueprints/lab/session.ts';
import { firstDesign, type Design } from './blueprints/ticket-sale/design.ts';
import type { Estimate } from './blueprints/ticket-sale/estimate.ts';
import { ticketSaleFormat } from './blueprints/ticket-sale/sessionFormat.ts';
import { levels } from './catalog/levels.ts';
import { languageKey } from './languages/savedLanguage.ts';
import { saveCaseFile } from './incidents/caseFile.ts';
import type { InvestigationAction } from './incidents/investigation.ts';
import { loadIncident } from './incidents/loadIncident.ts';
import type { IncidentRecording } from './catalog/incidentRecording.ts';
import { saveChoice } from './interview-plan/choice.ts';
import { lastViewKey } from './view-switch/lastView.ts';
import { loadRead, markRead } from './lesson-links/readLessons.ts';
import { openBuiltPage } from './openBuiltPage.ts';
import { saveDraft as saveCode, saveSolved } from './problem-notebook/notebook.ts';
import { newDraft, withComment, withDecision } from './reviews/draft.ts';
import { loadReview } from './reviews/loadReview.ts';
import { saveDraft } from './reviews/savedReviews.ts';
import { takeOver } from './takeOver.tsx';
import { required } from './test/required.ts';
import { saveBriefWidth } from './workspace/briefWidth.ts';

const lessonId = 'java-arrays';
const lesson = `/lessons/${lessonId}`;

let root: HTMLElement;
let app: Root | undefined;

/** Shows a page the way the build wrote it. */
async function arriveAt(address: string) {
  window.history.replaceState(null, '', address);
  root = document.createElement('div');
  const [page = ''] = address.split('#');
  const builtPage = await openBuiltPage(page);
  root.innerHTML = renderToString(
    <StrictMode>
      <App builtPage={builtPage} />
    </StrictMode>,
  );
  document.body.replaceChildren(root);
}

beforeEach(async () => {
  vi.stubGlobal('fetch', () => Promise.reject(new Error('offline')));
  await arriveAt(lesson);
});

afterEach(() => {
  // Or it would notice that the next test is at another address.
  act(() => app?.unmount());
  app = undefined;
  window.localStorage.clear();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

/** Takes the page over and gives what React had to correct, which should be nothing. */
async function open(page = lesson): Promise<unknown[]> {
  const corrections: unknown[] = [];
  await act(async () => {
    app = await takeOver(root, page, { onRecoverableError: (error) => corrections.push(error) });
  });
  return corrections;
}

function solveEveryBug() {
  persistBestScores(
    window.localStorage,
    Object.fromEntries(levels.map(({ id }) => [id, practicedScore])),
  );
}

it('matches the page, even for a reader the build knows nothing about', async () => {
  markRead(window.localStorage, lessonId, true);
  solveEveryBug();
  window.localStorage.setItem(lastViewKey, 'list');
  saveChoice(window.localStorage, { job: 'backend', stack: 'java', days: 3, minutesPerDay: 60 });
  const heading = screen.getByRole('heading', { level: 1 });
  expect(screen.queryByText('You’ve read this one.')).not.toBeInTheDocument();

  expect(await open()).toEqual([]);
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  expect(await screen.findByText('You’ve read this one.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Interview Plan' })).toBeInTheDocument();
});

it.each([
  '/lessons/db-lost-updates',
  '/lessons/spring-connection-pools',
  '/lessons/react-state',
  '/lessons/python-lists',
  '/lessons/event-loop',
  '/lessons/browser-layout',
  '/dsa/hash-map',
  '/dsa/binary-search',
  '/big-o/common-costs',
  '/incidents/charged-twice',
  '/reviews/cache-the-menu',
  '/labs/ticket-sale',
  '/labs/short-links',
  '/labs/order-confirmations',
  '/problems/connect-once',
  '/problems/count-the-puddles',
])('matches %s, with its drawing and experiment there from the start', async (address) => {
  await arriveAt(address);
  expect(screen.queryByText('Loading an experiment…')).not.toBeInTheDocument();
  expect(await open(address)).toEqual([]);
});

it('opens a path with nothing done, and then where this player is', async () => {
  markRead(window.localStorage, 'debug-reproduce', true);
  await arriveAt('/paths/on-call');
  expect(screen.getByRole('link', { name: /^Start with Reproducing a bug/ })).toBeInTheDocument();

  expect(await open('/paths/on-call')).toEqual([]);
  expect(screen.getByText(/^1 of 20 done/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /^Continue with Logging/ })).toBeInTheDocument();
});

it.each([
  ['the reader chose last', '/dsa/stack', 'java'],
  ['the address names', '/dsa/stack#java', 'python'],
])('opens a topic in TypeScript, and then in the language %s', async (_, address, saved) => {
  window.localStorage.setItem(languageKey, saved);
  await arriveAt(address);
  const heading = screen.getByRole('heading', { level: 1, name: 'Stacks' });
  expect(screen.getByRole('heading', { name: /^In TypeScript/ })).toBeInTheDocument();
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();

  expect(await open('/dsa/stack')).toEqual([]);
  expect(screen.getByRole('heading', { name: /^In Java/ })).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: /^Java/ })).toBeChecked();
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
});

it('keeps the section being read where it is when a topic opens in another language', async () => {
  window.localStorage.setItem(languageKey, 'java');
  await arriveAt('/dsa/stack');
  window.scrollBy = vi.fn();
  // The code above the last section is longer in Java than in TypeScript.
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const isJava = screen.queryByRole('heading', { name: /^In Java/ }) !== null;
    return { top: this.id === 'section-explain' ? (isJava ? 340 : 100) : 0 } as DOMRect;
  });
  await open('/dsa/stack');
  expect(window.scrollBy).toHaveBeenCalledExactlyOnceWith({ top: 240, behavior: 'instant' });
});

it('switches a topic to another language without leaving the page', async () => {
  await arriveAt('/dsa/stack');
  const heading = screen.getByRole('heading', { level: 1 });
  await open('/dsa/stack');
  act(() => screen.getByRole('radio', { name: /^Python/ }).click());
  expect(screen.getByRole('heading', { name: /^In Python/ })).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  expect(currentAddress()).toBe('/dsa/stack#python');
});

it('switches a lesson to another language, and keeps the text until the other one is here', async () => {
  await arriveAt('/lessons/variables');
  const heading = screen.getByRole('heading', { level: 1 });
  expect(await open('/lessons/variables')).toEqual([]);

  act(() => screen.getByRole('radio', { name: /^Java/ }).click());
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  expect(screen.getByText('type inference')).toBeInTheDocument();
  expect(screen.getByRole('radio', { name: /^Java/ })).toBeChecked();

  expect(await screen.findByText('wrapper class')).toBeInTheDocument();
  expect(screen.queryByText('type inference')).not.toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1 })).toBe(heading);
  expect(currentAddress()).toBe('/lessons/java-variables');
});

it('opens a Problem with its starter code, and then the way this player left it', async () => {
  saveCode(window.localStorage, 'connect-once', 'export const once = 1;');
  saveSolved(window.localStorage, 'connect-once');
  saveBriefWidth(window.localStorage, 30);
  await arriveAt('/problems/connect-once');
  const statement = screen.getByText(/ask for the database connection/);
  expect(screen.getByRole('group', { name: 'Your code' })).toHaveTextContent('Not written yet');
  expect(screen.queryByRole('heading', { name: 'Solved' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Run the tests' })).not.toBeInTheDocument();

  expect(await open('/problems/connect-once')).toEqual([]);
  expect(screen.getByText(/ask for the database connection/)).toBe(statement);
  expect(await screen.findByRole('textbox', { name: 'Your code' })).toHaveTextContent(
    'export const once = 1;',
  );
  expect(screen.getByRole('heading', { name: 'Solved' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Run the tests' })).toBeInTheDocument();
  expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', '30');
});

it('opens an incident with its alert, and then the way this player left it', async () => {
  const incident = await loadIncident('charged-twice');
  const { fault } = incident;
  saveCaseFile(window.localStorage, incident, {
    actions: [{ type: 'accuse-line', line: fault }],
    notes: 'A retry without a key?',
  });
  solveEveryBug();
  await arriveAt('/incidents/charged-twice');
  const alert = screen.getByText(/they all say they only pressed Pay once/);
  const evidence = screen.getByRole('list', { name: 'Evidence' });
  expect(
    within(evidence)
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['82 log lines', '3 database tables', '4 deploys', '5 files of code']);
  expect(screen.getByRole('list', { name: 'Steps' })).toHaveTextContent(/^Find the causeLook/);
  expect(screen.getByRole('link', { name: 'Start with a smaller bug' })).toBeInTheDocument();
  expect(within(screen.getByRole('main')).queryByRole('button')).not.toBeInTheDocument();

  expect(await open('/incidents/charged-twice')).toEqual([]);
  expect(screen.getByText(/they all say they only pressed Pay once/)).toBe(alert);
  expect(screen.getByRole('region', { name: 'How would you fix the cause?' })).toBeInTheDocument();
  expect(screen.getByLabelText('What do you think is going on?')).toHaveValue(
    'A retry without a key?',
  );
  expect(screen.getByRole('tab', { name: 'Logs' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /smaller bug/ })).not.toBeInTheDocument();
});

it('opens a review with its description, and then the way this player left it', async () => {
  const review = await loadReview('renew-a-loan');
  const line = { file: 'src/renewLoan.ts', line: 37 };
  const comment = { line, kind: 'correctness', note: 'Counts from today.' } as const;
  const draft = withComment(newDraft(true), comment);
  saveDraft(window.localStorage, review, draft);
  solveEveryBug();
  await arriveAt('/reviews/renew-a-loan');
  const description = screen.getByText(/lends drills and ladders/);
  const changes = screen.getByRole('region', { name: 'Files changed' });
  const isDueDate = ({ textContent }: Element) => textContent.includes('const dueOn = addDays');
  const code = required([...changes.querySelectorAll('code')].find(isDueDate), 'the due date');
  expect(screen.queryByText(/Counts from today/)).not.toBeInTheDocument();
  expect(within(screen.getByRole('main')).queryByRole('button')).not.toBeInTheDocument();
  expect(screen.queryByRole('radio')).not.toBeInTheDocument();

  expect(await open('/reviews/renew-a-loan')).toEqual([]);
  expect(screen.getByText(/lends drills and ladders/)).toBe(description);
  expect(code).toBeInTheDocument();
  expect(screen.getAllByText(/Counts from today/)[0]).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Request changes' })).toBeEnabled();
  expect(screen.getByRole('group', { name: 'How to play' })).toBeInTheDocument();
});

it('stays at the description when the app arrives and the review was sent before', async () => {
  const review = await loadReview('split-a-bill');
  saveDraft(window.localStorage, review, withDecision(newDraft(false), 'approve'));
  await arriveAt('/reviews/split-a-bill');
  expect(screen.queryByRole('region', { name: 'How it went' })).not.toBeInTheDocument();

  expect(await open('/reviews/split-a-bill')).toEqual([]);
  expect(screen.getByRole('region', { name: 'How it went' })).toBeInTheDocument();
  expect(document.body).toHaveFocus();
  expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
});

it('opens a lab with the first design, and then the way this player left it', async () => {
  // It plays the last run again to show it, which this test doesn't wait for.
  vi.stubGlobal(
    'Worker',
    class extends EventTarget {
      postMessage() {}
      terminate() {}
    },
  );
  const session: Session<Design, Estimate> = {
    design: { ...firstDesign, servers: 4 },
    ownCrowd: null,
    estimate: { peak: 300, perServer: 60 },
    guess: 'servers',
    runs: [
      {
        number: 1,
        design: firstDesign,
        rush: 'first',
        guess: null,
        result: { targets: [{ id: 'budget', isMet: true, actual: 40 }], answeredWithin: 9 },
      },
    ],
    comparedWith: null,
  };
  saveSession(window.localStorage, ticketSaleFormat, session);
  await arriveAt('/labs/ticket-sale');
  const requirement = screen.getByText('no seat is sold twice');
  expect(screen.getByLabelText('How many')).toHaveValue(1);
  expect(screen.getByLabelText('How many')).toBeDisabled();
  expect(screen.getByRole('heading', { name: '1 server' })).toBeInTheDocument();
  expect(screen.getByLabelText('The servers')).not.toBeChecked();
  expect(within(screen.getByRole('main')).queryByRole('button')).not.toBeInTheDocument();

  expect(await open('/labs/ticket-sale')).toEqual([]);
  expect(screen.getByText('no seat is sold twice')).toBe(requirement);
  expect(requirement).toBeVisible();
  expect(screen.getByLabelText('How many')).toHaveValue(4);
  expect(screen.getByLabelText('How many')).toBeEnabled();
  expect(screen.getByLabelText(/^Requests a second in the first/)).toHaveValue(300);
  expect(screen.getByLabelText('The servers')).toBeChecked();
  expect(screen.getByRole('heading', { name: /^How the evening went/ })).toBeInTheDocument();
  expect(document.body).toHaveFocus();
  expect(loadSession(window.localStorage, ticketSaleFormat)).toEqual(session);
});

it('folds a step of a lab that was opened before the app arrived', async () => {
  await arriveAt('/labs/ticket-sale');
  const [, second, calls] = root.querySelectorAll<HTMLDetailsElement>('details.step');
  const numbers = required(second, 'the second step');
  // The browser says so right away, when nobody is listening yet.
  const isSaid = new Promise((resolve) => numbers.addEventListener('toggle', resolve));
  numbers.open = true;
  await isSaid;
  await open('/labs/ticket-sale');
  act(() => within(numbers).getByRole('button', { name: /^Next/ }).click());
  expect(numbers).not.toHaveAttribute('open');
  expect(calls).toHaveAttribute('open');
});

it.each<[string, (incident: IncidentRecording) => InvestigationAction[]]>([
  ['halfway', ({ fault }) => [{ type: 'accuse-line', line: fault }]],
  [
    'resolved',
    ({ fault, fixes, preventions: [prevention] }) => [
      { type: 'accuse-line', line: fault },
      {
        type: 'choose-fix',
        fixId: required(
          fixes.find(({ correct }) => correct),
          'the fix',
        ).id,
      },
      { type: 'choose-prevention', preventionId: required(prevention, 'a prevention').id },
    ],
  ],
])('stays at the alert when the app arrives, with the incident %s', async (_, actionsFor) => {
  const incident = await loadIncident('charged-twice');
  saveCaseFile(window.localStorage, incident, { actions: actionsFor(incident), notes: '' });
  await arriveAt('/incidents/charged-twice');
  expect(await open('/incidents/charged-twice')).toEqual([]);
  expect(document.body).toHaveFocus();
  expect(root.querySelector('.workspace')).toHaveAttribute('data-desk-first', 'false');
  expect(window.scrollTo).not.toHaveBeenCalled();
  expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
});

it('leaves the reader where they are', async () => {
  await open();
  expect(window.scrollTo).not.toHaveBeenCalled();
  expect(document.body).toHaveFocus();
});

it('asks how an answer went when its points were opened before the app arrived', async () => {
  await arriveAt('/lessons/java-equality');
  required(root.querySelector<HTMLDetailsElement>('.prose details'), 'the points').open = true;
  expect(await open('/lessons/java-equality')).toEqual([]);
  expect(screen.getByRole('group', { name: 'Did you cover the points?' })).toBeInTheDocument();
});

it('makes the button work', async () => {
  expect(screen.queryByRole('button', { name: 'Mark as read' })).not.toBeInTheDocument();
  await open();
  act(() => screen.getByRole('button', { name: 'Mark as read' }).click());
  await waitFor(() => expect(loadRead(window.localStorage)).toEqual([lessonId]));
});

it('keeps the text and says so when the lesson’s files don’t arrive', async () => {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  await open('/lessons/no-such-lesson');
  expect(screen.getByText(/Reload the page to get the rest\.$/)).toHaveAttribute('role', 'status');
  expect(screen.getByText(/ordered collection of values/)).toBeInTheDocument();
});

it.each([
  ['/lessons/nope', 'no lesson called nope'],
  ['/dsa/nope', 'no topic called nope'],
  ['/#/bugs', 'no page for /#/bugs'],
])('needs a page that the build writes, not %s', async (address, message) => {
  await expect(openBuiltPage(address)).rejects.toThrow(message);
});
