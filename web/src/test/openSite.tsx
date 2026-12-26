import { render } from '@testing-library/react';
import { vi } from 'vitest';
import type { Session } from '../account/session.ts';
import { App } from '../App.tsx';
import { goTo } from './goTo.ts';

export const signedOut: Session = { signInWith: ['github'], player: null };

export const signedIn: Session = {
  ...signedOut,
  player: { id: 42, username: 'mira-dev', provider: 'github', signedUpAt: '2026-12-01' },
};

/** What the API says to a request. Without an answer, it says who is signed in. */
type Answer = (path: string, body: unknown) => Response | undefined;

/** The whole site at an address, with a made-up API. */
export function openSite(address: string, session: Session, answer: Answer) {
  vi.stubGlobal('fetch', async (path: string, { body }: RequestInit = {}) => {
    const sent: unknown = typeof body === 'string' ? JSON.parse(body) : undefined;
    return answer(path, sent) ?? Response.json(session);
  });
  goTo(address);
  return render(<App />);
}
