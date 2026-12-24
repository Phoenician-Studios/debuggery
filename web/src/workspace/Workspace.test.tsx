// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { briefWidths, loadBriefWidth } from './briefWidth.ts';
import { Workspace } from './Workspace.tsx';

afterEach(cleanup);

it('has a divider that arrow keys move, and remembers where it was left', async () => {
  const store = inMemoryStore();
  const { container } = render(
    <main>
      <Workspace brief={<h1>The brief</h1>} desk={<p>The desk</p>} store={store}>
        The work
      </Workspace>
    </main>,
  );
  const divider = screen.getByRole('separator', { name: 'Width of the left column' });
  expect(divider).toHaveAttribute('aria-valuenow', String(briefWidths.usual));

  await userEvent.tab();
  expect(divider).toHaveFocus();
  await userEvent.keyboard('{ArrowRight}{ArrowRight}');
  expect(divider).toHaveAttribute('aria-valuenow', String(briefWidths.usual + 2));
  expect(loadBriefWidth(store)).toBe(briefWidths.usual + 2);

  await userEvent.dblClick(divider);
  expect(loadBriefWidth(store)).toBe(briefWidths.usual);
  await expectNoAxeViolations(container);
});

it('leaves the desk out when there is none', () => {
  const { container } = render(
    <Workspace brief="The brief" store={inMemoryStore()}>
      The work
    </Workspace>,
  );
  expect(container.querySelector('.workspace__desk')).toBeNull();
});
