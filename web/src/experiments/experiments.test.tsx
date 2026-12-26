// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { lessons } from '../lessons/catalog.ts';
import { loadLessonParts } from '../lessons/loadLessonParts.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { required } from '../test/required.ts';
import { experiments } from './experiments.ts';
import { ExperimentSlot } from './ExperimentSlot.tsx';

afterEach(cleanup);

async function open(name: string) {
  const { container } = render(<ExperimentSlot name={name} />);
  const experiment = within(await screen.findByRole('region'));
  return {
    container,
    experiment,
    result: required(container.querySelector('.experiment__result'), 'a result'),
  };
}

async function type(label: string, value: string) {
  const field = screen.getByLabelText(label);
  await userEvent.clear(field);
  await userEvent.type(field, value);
}

describe('the experiments', () => {
  it('are the ones the lessons ask for', async () => {
    const parts = (await Promise.all(lessons.map(loadLessonParts))).flat();
    const wanted = parts.flatMap((part) => (part.kind === 'experiment' ? [part.name] : []));
    expect(wanted.toSorted()).toEqual(Object.keys(experiments).toSorted());
  });

  it('show how retries multiply, and what one service less changes', async () => {
    const { container, experiment, result } = await open('retry-storm');
    expect(result).toHaveTextContent('27 calls reach the database for one visitor. 3 × 3 × 3 = 27');
    expect(experiment.getAllByRole('listitem').at(-1)).toHaveTextContent(
      'stock calls the database27 times',
    );
    await type('How many', '2');
    expect(result).toHaveTextContent('9 calls reach');
    await type('Up to', '1');
    expect(result).toHaveTextContent('1 call reaches the database for one visitor. 1 × 1 = 1');
    await expectNoAxeViolations(container);
  });

  it('show that one service that retries is enough', async () => {
    const { result } = await open('retry-storm');
    await userEvent.click(screen.getByLabelText('Only the one that calls the database'));
    expect(result).toHaveTextContent('3 calls reach the database for one visitor. 1 × 1 × 3 = 3');
  });

  it('show that only jitter spreads a crowd', async () => {
    const { container, experiment, result } = await open('retry-waits');
    expect(result).toHaveTextContent('Everyone has a response after 10 seconds.');
    expect(result).toHaveTextContent('got 5,500 calls and turned 4,500 of them away');
    await userEvent.click(screen.getByLabelText(/^Exponential backoff:/));
    expect(result).toHaveTextContent('after 63 seconds');
    expect(experiment.getByRole('img')).toHaveAccessibleName(
      /^Calls in a tenth of a second, over 120 seconds\. The busiest: between 0 and 1\.2 s, 100 handled and 900 turned away; between 2\.4 and 3\.6 s, /,
    );
    await userEvent.click(screen.getByLabelText(/full jitter/));
    expect(experiment.getByRole('img')).toHaveAccessibleName(
      /^Calls in a tenth of a second, over 10 seconds/,
    );
    await expectNoAxeViolations(container);
  });

  it('show how few users have to move when a shard is added', async () => {
    const { container, experiment, result } = await open('add-shard');
    expect(result).toHaveTextContent(/^8,\d+ of 10,000 users move\./);
    expect(experiment.getAllByRole('listitem')).toHaveLength(5);
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getByLabelText(/^Consistent hashing/));
    await type('On the ring', '100');
    expect(result).toHaveTextContent(/^2,\d+ of 10,000 users move\./);
    expect(experiment.getAllByRole('listitem')[0]).toHaveTextContent('moved here: 0');
  });

  it('show who misses their own change, and what each way out costs', async () => {
    const { container, experiment, result } = await open('read-replica');
    expect(result).toHaveTextContent('670 people open a page without the change they just saved.');
    expect(result).toHaveTextContent('The primary answers none of these reads.');
    expect(experiment.getAllByRole('listitem')).toHaveLength(4);
    await userEvent.click(screen.getByLabelText(/^The primary for a while/));
    expect(result).toHaveTextContent('2 people open a page without');
    await type('For a while means', '5');
    expect(result).toHaveTextContent('Everyone sees their own change on every page.');
    expect(result).toHaveTextContent('The primary answers 75% of these reads.');
    await userEvent.click(screen.getByLabelText(/^The replica, once it has caught up/));
    expect(result).toHaveTextContent('The first page waits 335 ms');
    await expectNoAxeViolations(container);
  });

  it('show what a new minute on the clock lets through', async () => {
    const { container, experiment, result } = await open('rate-limits');
    expect(result).toHaveTextContent('200 requests got through within 60 seconds.');
    expect(experiment.getByRole('img')).toHaveAccessibleName(
      'Calls in a second, over 120 seconds. The busiest: between 59 and 60 s, 100 handled and 0 turned away; between 61 and 62 s, 100 handled and 0 turned away.',
    );
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getByLabelText(/^Sliding window/));
    expect(result).toHaveTextContent('100 requests got through within 60 seconds.');
    await userEvent.click(screen.getByLabelText(/^Token bucket/));
    await type('Comes after', '30');
    expect(result).toHaveTextContent('150 requests got through within 60 seconds.');
    expect(result).toHaveTextContent('and the second got 50.');
  });

  it('let the reader pick the order in which two people save', async () => {
    const { container, experiment, result } = await open('lost-updates');
    expect(result).toHaveTextContent('Ana’s change is lost. The database says 7 jars.');
    await expectNoAxeViolations(container);

    await userEvent.click(screen.getByLabelText(/^Optimistic lock/));
    expect(result).toHaveTextContent('Ben has to read again');
    await userEvent.click(experiment.getByRole('button', { name: 'Ben reads again' }));
    await userEvent.click(experiment.getByRole('button', { name: 'Ben saves' }));
    expect(result).toHaveTextContent('Both changes are saved. The database says 6 jars.');
    expect(experiment.getAllByRole('listitem')).toHaveLength(6);

    const done = experiment.getByRole('button', { name: 'Ben is done' });
    expect(done).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(done);
    expect(experiment.getAllByRole('listitem')).toHaveLength(6);

    await userEvent.click(experiment.getByRole('button', { name: 'Start over' }));
    expect(experiment.queryAllByRole('listitem')).toHaveLength(0);
    expect(result).toHaveTextContent('They aren’t finished yet. The database says 10 jars.');
    await expectNoAxeViolations(container);
  });

  it('show that a connection held during a slow call is what empties the pool', async () => {
    const { container, experiment, result } = await open('connection-pool');
    expect(result).toHaveTextContent('890 of 1,200 requests in a minute got no connection.');
    expect(result).toHaveTextContent(
      '20 requests a second × 2.05 seconds each = 41 needed at once on average.',
    );
    expect(experiment.getByText('10 held during the call')).toBeInTheDocument();
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getByLabelText('Before the transaction'));
    expect(result).toHaveTextContent('All 1,200 requests in a minute got a connection.');
    expect(experiment.getByText('9 free')).toBeInTheDocument();
  });

  it('say so when some clients never get a response', async () => {
    const { result } = await open('retry-waits');
    await userEvent.click(screen.getByLabelText(/^Exponential backoff:/));
    await type('How many', '5000');
    await type('Handles', '10');
    expect(result).toHaveTextContent(/After 2 minutes, 4,\d+ clients still have no response/);
  });

  it('tell a screen reader about the last change only, once it has settled', async () => {
    const { experiment } = await open('retry-waits');
    const announced = experiment.getByRole('status');
    expect(announced).toBeEmptyDOMElement();
    await type('Handles', '500');
    expect(announced).toBeEmptyDOMElement();
    await waitFor(() =>
      expect(announced).toHaveTextContent(/^Everyone has a response after 2 sec/),
    );
  });

  it('tell a screen reader about every step, also one that changes nothing yet', async () => {
    const { experiment } = await open('lost-updates');
    const announced = experiment.getByRole('status');
    await userEvent.click(experiment.getByRole('button', { name: 'Start over' }));
    await waitFor(() => expect(announced).toHaveTextContent(/^They aren’t finished yet/));
    await userEvent.click(experiment.getByRole('button', { name: 'Ana reads' }));
    await waitFor(() => expect(announced).toHaveTextContent(/^Ana reads 10\. They aren’t/));
  });

  it('leave the lesson alone when they don’t load', async () => {
    const { container } = render(
      <ExperimentSlot name="retry-storm" load={() => Promise.reject(new Error('offline'))} />,
    );
    expect(screen.getByText('Loading an experiment…')).toBeInTheDocument();
    expect(await screen.findByText(/it didn’t load/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('say so when nothing has that name', async () => {
    render(<ExperimentSlot name="nope" />);
    expect(await screen.findByText(/it didn’t load/)).toBeInTheDocument();
  });
});
