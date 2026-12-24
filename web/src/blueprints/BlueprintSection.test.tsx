// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import BlueprintSection from './BlueprintSection.tsx';
import { blueprints } from './catalog.ts';

afterEach(cleanup);

it.each(blueprints)('opens $id', ({ id, title }) => {
  render(<BlueprintSection blueprintId={id} store={inMemoryStore()} />);
  expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
});

it('says when there is no such Blueprint', async () => {
  const { container } = render(<BlueprintSection blueprintId="nope" store={inMemoryStore()} />);
  expect(screen.getByText(/There’s no blueprint called “nope”/)).toBeInTheDocument();
  await expectNoAxeViolations(container);
});
