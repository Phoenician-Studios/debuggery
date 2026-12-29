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

  it('shows the result of a query as tables, and says what is different', async () => {
    const { container } = render(
      <TestResults
        tests={[
          {
            name: 'counts rides',
            passed: false,
            comparison: {
              kind: 'tables',
              expected: {
                columns: ['name', 'rides'],
                rows: [{ values: ['Harbor', '1'], differs: [false, true] }],
                rowsLeft: 0,
              },
              received: {
                columns: ['name', 'count'],
                rows: [{ values: ['Harbor', null], differs: [false, true] }],
                rowsLeft: 1200,
              },
            },
          },
        ]}
        hints={{}}
      />,
    );
    const expected = within(screen.getByRole('table', { name: 'Expected' }));
    expect(expected.getByRole('cell', { name: 'Harbor' })).toBeVisible();
    expect(expected.getByRole('cell', { name: '1 (not in your result)' })).toBeVisible();

    const received = within(screen.getByRole('table', { name: 'Your query returned' }));
    expect(received.getByRole('columnheader', { name: 'count' })).toBeVisible();
    expect(received.getByRole('cell', { name: 'null (wrong)' })).toBeVisible();
    expect(screen.getByText('and 1,200 more rows')).toBeVisible();
    await expectNoAxeViolations(container);
  });

  it('says so when a query returned no rows', () => {
    const none = { columns: ['name'], rows: [], rowsLeft: 0 };
    render(
      <TestResults
        tests={[
          {
            name: 'a',
            passed: false,
            comparison: { kind: 'tables', expected: none, received: none },
          },
        ]}
        hints={{}}
      />,
    );
    expect(screen.getAllByRole('cell', { name: 'No rows' })).toHaveLength(2);
  });

  it('shows the values a test compared, with what differs marked', async () => {
    const { container } = render(
      <TestResults
        tests={[
          {
            name: 'merges',
            passed: false,
            message: 'keeps the size',
            comparison: {
              kind: 'values',
              expected: [
                { text: '{ size: ', differs: false },
                { text: '18', differs: true },
                { text: ' }', differs: false },
              ],
              received: [{ text: '{}', differs: false }],
            },
          },
        ]}
        hints={{}}
      />,
    );
    expect(screen.getByText('keeps the size')).toBeVisible();
    const [expected, received] = screen.getAllByRole('definition');
    expect(expected).toHaveTextContent('{ size: 18 }');
    expect(received).toHaveTextContent('{}');
    expect(screen.getAllByRole('mark').map((mark) => mark.textContent)).toEqual(['18']);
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
