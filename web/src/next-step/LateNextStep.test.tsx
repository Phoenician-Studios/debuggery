// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { expectNoAxeViolations } from '../test/axe.ts';

const nextLab = { label: 'Next lab: Short links', href: '/labs/short-links' };

async function renderLate() {
  const { LateNextStep } = await import('./LateNextStep.tsx');
  return render(
    <main>
      <h1>Ticket sale</h1>
      <LateNextStep
        store={inMemoryStore()}
        currentId="lab:ticket-sale"
        inList={nextLab}
        finished="You’ve solved every lab."
      />
    </main>,
  );
}

beforeEach(() => {
  vi.resetModules();
});

afterEach(() => {
  cleanup();
  vi.doUnmock('./NextStep.tsx');
});

it('shows the next step once it has arrived', async () => {
  const { container } = await renderLate();
  expect(await screen.findByRole('link', { name: 'Next lab: Short links →' })).toHaveAttribute(
    'href',
    nextLab.href,
  );
  await expectNoAxeViolations(container);
});

it('leaves the page as it is when the next step can’t be downloaded', async () => {
  const fail = vi.fn(() => {
    throw new Error('offline');
  });
  vi.doMock('./NextStep.tsx', fail);
  const { container } = await renderLate();
  await vi.waitFor(() => expect(fail).toHaveBeenCalled());
  expect(screen.getByRole('heading', { name: 'Ticket sale' })).toBeVisible();
  expect(screen.queryByRole('link')).not.toBeInTheDocument();
  await expectNoAxeViolations(container);
});
