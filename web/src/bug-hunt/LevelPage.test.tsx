// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as recordingLoader from '../levels/loadRecording.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { recordings } from '../test/recordings.ts';
import { required } from '../test/required.ts';
import { LevelPage } from './LevelPage.tsx';

vi.mock('../levels/loadRecording.ts', { spy: true });

const level = required(recordings[0], 'a Level');

function renderLevel() {
  vi.mocked(recordingLoader.loadedRecording).mockReturnValue(undefined);
  return render(
    <LevelPage
      level={level}
      wayBack={{ name: 'All galaxies', href: '#/' }}
      next={null}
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
    const heading = await screen.findByRole('heading', { name: level.title });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(container.querySelector('.code-file .syntax-keyword')).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("offers a reload when the Level can't be downloaded", async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    vi.mocked(recordingLoader.loadRecording).mockRejectedValue(new Error('Offline'));
    const { container } = renderLevel();
    expect(await screen.findByRole('alert')).toHaveTextContent(/^This page didn’t load\./);
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
