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
    expect(result).toHaveTextContent('Everyone has an answer after 10 seconds.');
    expect(result).toHaveTextContent('got 5,500 calls and turned 4,500 of them away');
    await userEvent.click(screen.getByLabelText(/^Exponential backoff:/));
    expect(result).toHaveTextContent('after 63 seconds');
    expect(experiment.getByRole('img')).toHaveAccessibleName(
      'Calls over 120 seconds. The busiest moment had 1,000 in a tenth of a second.',
    );
    await userEvent.click(screen.getByLabelText(/with jitter/));
    expect(experiment.getByRole('img')).toHaveAccessibleName(/^Calls over 10 seconds/);
    await expectNoAxeViolations(container);
  });

  it('say so when some clients never get an answer', async () => {
    const { result } = await open('retry-waits');
    await userEvent.click(screen.getByLabelText(/^Exponential backoff:/));
    await type('How many', '5000');
    await type('Answers', '10');
    expect(result).toHaveTextContent(/After 2 minutes, 4,\d+ clients still have no answer/);
  });

  it('tell a screen reader about the last change only, once it has settled', async () => {
    const { experiment } = await open('retry-waits');
    const announced = experiment.getByRole('status');
    expect(announced).toBeEmptyDOMElement();
    await type('Answers', '500');
    expect(announced).toBeEmptyDOMElement();
    await waitFor(() => expect(announced).toHaveTextContent(/^Everyone has an answer after 2 sec/));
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
