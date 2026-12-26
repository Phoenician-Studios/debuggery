// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../test/axe.ts';
import { AccountPanel } from './AccountPanel.tsx';

type PanelAccount = Parameters<typeof AccountPanel>[0]['account'];

const session: PanelAccount['session'] = {
  signInWith: ['github'],
  player: { id: 42, username: 'mira-dev', provider: 'github', signedUpAt: '2026-12-01' },
};

afterEach(cleanup);

describe('AccountPanel', () => {
  it.each([
    ['saving', /Saving your progress…/],
    ['saved', /Your progress is saved\./],
    ['waiting', /isn’t saved to your account yet/],
  ] as const)(
    'says how saving is going while %s, and leads to the account',
    async (saveStatus, text) => {
      const { container } = render(<AccountPanel account={{ session, saveStatus }} />);

      expect(screen.getByText(text)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Your account' })).toHaveAttribute(
        'href',
        '/#/account',
      );
      await expectNoAxeViolations(container);
    },
  );
});
