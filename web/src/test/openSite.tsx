import { render } from '@testing-library/react';
import { vi } from 'vitest';
import type { Session } from '../account/session.ts';
import { App } from '../App.tsx';
import { mira } from './mira.ts';

export const signedOut: Session = {
  signInWith: ['github'],
  needsAccount: false,
  player: null,
};

export const signedIn: Session = { ...signedOut, player: mira };

/** What the API says to a request. Without an answer, it says who is signed in. */
type Answer = (path: string, body: unknown) => Response | Promise<Response> | undefined;

/** The whole site at an address, with a made-up API. */
export function openSite(address: string, session: Session, answer: Answer) {
  vi.stubGlobal('fetch', async (path: string, { body }: RequestInit = {}) => {
    const sent: unknown = typeof body === 'string' ? JSON.parse(body) : undefined;
    return answer(path, sent) ?? Response.json(session);
  });
  window.history.replaceState(null, '', address);
  return render(<App />);
}
