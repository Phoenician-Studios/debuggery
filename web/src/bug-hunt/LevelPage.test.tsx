// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as recordingLoader from '../levels/loadRecording.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { guessLine } from '../test/guessLine.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';
import { inMemoryStore } from '../storage/store.ts';
import { LevelPage } from './LevelPage.tsx';

vi.mock('../levels/loadRecording.ts', { spy: true });

const level = required(recordings[0], 'a Level');

function renderLevel() {
  vi.mocked(recordingLoader.loadedRecording).mockReturnValue(undefined);
  return render(
    <LevelPage
      startsScored
      offersScore
      onScoredChange={() => undefined}
      level={level}
      next={null}
      store={inMemoryStore()}
      onAction={() => undefined}
      onSolved={() => undefined}
    />,
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('LevelPage', () => {
  it('says the Level is loading, then opens it', async () => {
    const { container } = renderLevel();
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: level.title })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('heading', { name: level.title })).toHaveFocus());
    expect(container.querySelector('.code-file .syntax-keyword')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('says what to do and what a mistake costs, then shows the bug beside the fixes', async () => {
    const { container } = renderLevel();
    await screen.findByText('Which line has the bug?');
    const currentStep = () => container.querySelector('[aria-current="step"]');
    expect(currentStep()).toHaveTextContent(
      /^Find the line with the bug.*inspect a value from when the code ran, for 10 points/,
    );
    expect(screen.getByText(/A wrong line costs 15 points/)).toBeInTheDocument();

    const { line } = level.fault;
    await guessLine(userEvent, screen.getByRole('button', { name: new RegExp(`^Line ${line}:`) }));
    expect(currentStep()).toHaveTextContent(/^Fix it/);
    expect(screen.queryByText(/A wrong line costs/)).not.toBeInTheDocument();
    const fixes = screen.getByRole('region', { name: 'How would you fix it?' });
    expect(within(fixes).getByText(new RegExp(`^The bug, on line ${line}`))).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("says the player is offline when the Level can't be downloaded", async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    vi.mocked(recordingLoader.loadRecording).mockRejectedValue(new Error('Offline'));
    const { container } = renderLevel();
    const heading = await screen.findByRole('heading', { name: 'You’re offline' });
    await waitFor(() => expect(heading).toHaveFocus());
    await expectNoAxeViolations(container);
  });
});
