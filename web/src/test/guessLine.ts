import { screen } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';

/** Selects a line of code and says it's the problem. */
export async function guessLine(user: Pick<UserEvent, 'click'>, line: HTMLElement) {
  await user.click(line);
  await user.click(screen.getByRole('button', { name: /^Line \d+ is the problem$/ }));
}
