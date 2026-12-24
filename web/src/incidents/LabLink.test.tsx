// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { orderConfirmations } from '../blueprints/catalog.ts';
import { blueprintHref } from '../practice/practiceRoute.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { LabLink } from './LabLink.tsx';

afterEach(cleanup);

it('leads to the lab', async () => {
  const { container } = render(<LabLink id={orderConfirmations.id} />);
  expect(screen.getByRole('link', { name: orderConfirmations.title })).toHaveAttribute(
    'href',
    blueprintHref(orderConfirmations.id),
  );
  await expectNoAxeViolations(container);
});

it('shows nothing for a lab that isn’t there', () => {
  const { container } = render(<LabLink id="gone" />);
  expect(container).toBeEmptyDOMElement();
});
