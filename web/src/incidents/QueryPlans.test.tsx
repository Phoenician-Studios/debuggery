// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import type { QueryPlan } from '../catalog/incidentRecording.ts';
import { QueryPlans } from './QueryPlans.tsx';

afterEach(cleanup);

const plans: QueryPlan[] = [
  {
    name: 'Orders of Ana',
    about: 'The page that is slow.',
    query: 'select *\nfrom orders',
    text: 'Seq Scan on orders\n  Rows Removed by Filter: 9',
  },
  { name: 'Orders of Devi', about: 'The other one.', query: 'select 1', text: 'Result' },
];

function show({ pinned = '', followed = null as string | null } = {}) {
  const toggle = vi.fn();
  const { container } = render(
    <QueryPlans
      about="How to read these."
      plans={plans}
      pinBoard={{ isPinned: (id) => id === pinned, toggle }}
      following={{ names: ['Ana', 'Devi'], current: followed, toggle: () => {} }}
    />,
  );
  return { container, toggle };
}

it('shows each query with its plan', async () => {
  const { container } = show();
  expect(screen.getByText('How to read these.')).toBeInTheDocument();
  const plan = screen.getByText(/Rows Removed by Filter: 9/);
  expect(plan).not.toBeVisible();
  await userEvent.click(screen.getByText('Orders of Ana'));
  expect(plan).toBeVisible();
  await expectNoAxeViolations(container);
});

it('pins a plan', async () => {
  const { toggle } = show({ pinned: 'plan Orders of Devi' });
  expect(screen.getByRole('button', { name: 'Pin the plan for Orders of Devi' })).toBePressed();
  await userEvent.click(screen.getByRole('button', { name: 'Pin the plan for Orders of Ana' }));
  expect(toggle).toHaveBeenCalledWith({
    id: 'plan Orders of Ana',
    source: 'Query plan',
    text: 'Orders of Ana',
  });
});

it('marks the plans of the name the player follows', () => {
  show({ followed: 'Ana' });
  const followed = screen
    .getAllByRole('listitem')
    .filter((plan) => plan.dataset.followed === 'true');
  expect(followed).toHaveLength(1);
  expect(followed[0]).toHaveTextContent('Orders of Ana');
});
