// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { TestResults } from './TestResults.tsx';

const hints = { adds: 'Start with `0`.', subtracts: 'Which way round?', divides: 'By zero?' };
const results = (failing: readonly string[]) =>
  ['adds', 'subtracts', 'divides'].map((name) => ({ name, passed: !failing.includes(name) }));

afterEach(cleanup);

describe('TestResults', () => {
  it("offers the first failing test's hint, closed until it's asked for", async () => {
    const { container } = render(
      <TestResults tests={results(['subtracts', 'divides'])} hints={hints} />,
    );
    const failure = within(screen.getByText('subtracts').closest('li') ?? container);
    expect(screen.getAllByText('Hint for this test')).toHaveLength(1);
    expect(failure.getByText('Which way round?')).not.toBeVisible();

    await userEvent.click(failure.getByText('Hint for this test'));
    expect(failure.getByText('Which way round?')).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it('opens the first failing test, and the others when they are selected', async () => {
    const { container } = render(
      <TestResults
        tests={[
          { name: 'adds', passed: true },
          { name: 'subtracts', passed: false, message: 'Received: 3' },
          { name: 'divides', passed: false, message: 'Received: Infinity' },
        ]}
        hints={{}}
      />,
    );
    expect(screen.getByText('Received: 3')).toBeVisible();
    expect(screen.getByText('divides')).toBeVisible();
    expect(screen.getByText('Received: Infinity')).not.toBeVisible();

    await userEvent.click(screen.getByText('divides'));
    expect(screen.getByText('Received: Infinity')).toBeVisible();
    expect(screen.getByText('Received: 3')).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it('has nothing to open in a test without a message', () => {
    render(<TestResults tests={results(['adds'])} hints={{}} />);
    expect(screen.getByText('Fail')).toBeVisible();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
  });

  it.each([
    ['every test passes', results([]), hints],
    ['the failing test has no hint', results(['adds']), {}],
  ])('offers nothing when %s', (_name, tests, hints) => {
    render(<TestResults tests={tests} hints={hints} />);
    expect(screen.queryByText('Hint for this test')).not.toBeInTheDocument();
  });

  it('shows nothing before the tests have run', () => {
    const { container } = render(<TestResults tests={[]} hints={hints} />);
    expect(container).toBeEmptyDOMElement();
  });
});
