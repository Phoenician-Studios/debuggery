// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { WideTable } from './WideTable.tsx';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const columnWidth = 100;

/** Lays the table out in columns of 100 px, because jsdom has no layout engine. */
function show({ width }: { width: number }) {
  const columnOf = (element: HTMLElement) => (element as HTMLTableCellElement).cellIndex;
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (
    this: HTMLElement,
  ) {
    return columnOf(this) * columnWidth;
  });
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(columnWidth);
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(width);
  Element.prototype.scrollTo = function (this: Element, options?: ScrollToOptions | number) {
    if (typeof options !== 'object') return;
    this.scrollLeft = Math.min(options.left ?? 0, 3 * columnWidth - width);
    fireEvent.scroll(this);
  };
  return render(
    <>
      <h3 id="charges">charges</h3>
      <WideTable labelledBy="charges">
        <thead>
          <tr>
            <th scope="col">id</th>
            <th scope="col">status</th>
            <th scope="col">charged_at</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>paid</td>
            <td>14:06</td>
          </tr>
        </tbody>
      </WideTable>
    </>,
  );
}

it('names the columns that are cut off, brings them into view, and goes back', async () => {
  const { container } = show({ width: 150 });
  const table = screen.getByRole('region', { name: 'charges' });
  await expectNoAxeViolations(container);

  await userEvent.click(screen.getByRole('button', { name: 'More columns: status, charged_at' }));
  expect(table.scrollLeft).toBe(76);
  await userEvent.click(screen.getByRole('button', { name: 'More columns: charged_at' }));

  const back = screen.getByRole('button', { name: 'Back to the first column' });
  expect(back).toHaveFocus();
  await expectNoAxeViolations(container);
  await userEvent.click(back);
  expect(table.scrollLeft).toBe(0);
});

it('has no button when every column fits', async () => {
  const { container } = show({ width: 300 });
  expect(screen.getByRole('table')).toBeInTheDocument();
  expect(screen.queryByRole('button')).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});
