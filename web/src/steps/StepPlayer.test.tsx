// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import type { Walkthrough } from './scene.ts';
import { StepPlayer } from './StepPlayer.tsx';

afterEach(cleanup);

const walkthrough: Walkthrough = {
  title: 'Swap two cups',
  steps: [
    { says: 'Red is first.', scene: { boxes: [cup('red', 0), cup('blue', 1)] } },
    { says: 'Now they trade places.', scene: { boxes: [cup('red', 1), cup('blue', 0)] } },
  ],
};

function cup(id: string, column: number) {
  return { id, text: id, column, row: 0 };
}

const button = (name: string) => screen.getByRole('button', { name });
const drawing = () => screen.getByRole('img');

describe('StepPlayer', () => {
  it('goes through the steps and starts again', async () => {
    const { container } = render(<StepPlayer walkthrough={walkthrough} />);
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
    expect(drawing()).toHaveAccessibleName('red, blue.');
    await expectNoAxeViolations(container);

    await userEvent.click(button('Next'));
    expect(container.querySelector('[aria-live]')).toHaveTextContent('Now they trade places.');
    expect(drawing()).toHaveAccessibleName('blue, red.');
    await expectNoAxeViolations(container);

    await userEvent.click(button('Start again'));
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
    expect(button('Next')).toHaveFocus();
  });

  it('keeps the focus on Back at the first step', async () => {
    render(<StepPlayer walkthrough={walkthrough} />);
    await userEvent.click(button('Next'));
    await userEvent.click(button('Back'));
    await userEvent.click(button('Back'));
    expect(button('Back')).toHaveFocus();
    expect(button('Back')).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
  });

  it('follows the arrow keys, and stops at both ends', async () => {
    render(<StepPlayer walkthrough={walkthrough} />);
    button('Next').focus();
    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByText('Step 2 of 2')).toBeInTheDocument();
    await userEvent.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(screen.getByText('Step 1 of 2')).toBeInTheDocument();
  });
});
