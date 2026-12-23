// @vitest-environment jsdom
import { act, cleanup, configure, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore, type KeyValueStore } from '../bug-hunt/progress.ts';
import { useHash } from '../bug-hunt/useHashRoute.ts';
import { LoadBoundary } from '../practice/LoadBoundary.tsx';
import { runInPlace } from '../runner/runInPlace.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { topics } from './catalog.ts';
import DsaSection from './DsaSection.tsx';
import { parseDsaRoute } from './dsaRoute.ts';
import { TopicsScreen } from './TopicsScreen.tsx';

// The page loads the editor and draws several of them, which takes a busy machine a while.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });

/** The section as the site shows it, following the address. */
function Section({ store }: { store: KeyValueStore }) {
  const route = parseDsaRoute(useHash());
  return (
    <LoadBoundary>
      {route && (
        <DsaSection
          route={route}
          store={store}
          startRun={(project) => ({ result: runInPlace(project), stop: () => undefined })}
        />
      )}
    </LoadBoundary>
  );
}

const goStraightTo = (hash: string) => window.history.replaceState(null, '', hash);

/** Opens an address and gives its page a chance to load. */
function open(hash: string, store = inMemoryStore()) {
  goStraightTo(hash);
  return act(async () => render(<Section store={store} />));
}

const chooseLanguage = (name: RegExp) => userEvent.click(screen.getByRole('radio', { name }));
const codeNamed = (name: string) => screen.findByRole('region', { name });

beforeEach(() => {
  window.scrollTo = vi.fn();
  window.scrollBy = vi.fn();
});
afterEach(cleanup);

describe('the list', () => {
  it('links to every topic', async () => {
    const { container } = render(<TopicsScreen />);
    expect(screen.getByRole('heading', { name: 'Data structures and algorithms' })).toHaveFocus();
    const algorithms = within(screen.getByRole('region', { name: 'Algorithms' }));
    expect(algorithms.getByRole('link', { name: /Binary search/ })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(topics.length);
    await expectNoAxeViolations(container);
  });
});

describe('a topic', () => {
  it('says it is loading, then opens in TypeScript', async () => {
    goStraightTo('#/dsa/stack');
    const { container } = render(<Section store={inMemoryStore()} />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    const heading = await screen.findByRole('heading', { name: 'Stacks' });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(screen.getByRole('radio', { name: /TypeScript/ })).toBeChecked();
    expect(screen.getByRole('heading', { name: 'In TypeScript 7.1' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('switches language, changes the address and remembers the choice', async () => {
    const store = inMemoryStore();
    const { container } = await open('#/dsa/stack', store);
    await codeNamed('Linked nodes, in TypeScript');

    await chooseLanguage(/Java/);
    const java = await codeNamed('Linked nodes, in Java');
    expect(within(java).getByRole('group')).toHaveTextContent('record Node<T>');
    expect(within(java).queryByRole('button', { name: 'Run it' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'In Java 27' })).toBeInTheDocument();
    expect(window.location.hash).toBe('#/dsa/stack/java');
    expect(screen.getByRole('link', { name: /^Next: / })).toHaveAttribute(
      'href',
      '#/dsa/queue/java',
    );
    await expectNoAxeViolations(container);

    cleanup();
    await open('#/dsa/queue', store);
    expect(await screen.findByRole('radio', { name: /Java/ })).toBeChecked();
  });

  it('opens in the language of the address, whatever was used last', async () => {
    const store = inMemoryStore();
    await open('#/dsa/stack/java', store);
    await screen.findByRole('radio', { name: /Java/ });
    await chooseLanguage(/Java/);
    cleanup();
    await open('#/dsa/stack/python', store);
    expect(await screen.findByRole('radio', { name: /Python/ })).toBeChecked();
  });

  it('runs a TypeScript example', async () => {
    await open('#/dsa/queue/typescript');
    const example = await codeNamed('Two stacks, in TypeScript');
    await userEvent.click(within(example).getByRole('button', { name: 'Run it' }));
    expect(await within(example).findByText('Your run prints')).toBeInTheDocument();
    expect(within(example).getByText(/Pouring 3\s+Answering Ana/)).toBeInTheDocument();
  });

  it('jumps to a section from the contents', async () => {
    await open('#/dsa/stack');
    Element.prototype.scrollIntoView = vi.fn();
    await userEvent.click(await screen.findByRole('button', { name: 'What it costs' }));
    expect(screen.getByRole('heading', { name: 'What it costs' })).toHaveFocus();
  });

  it('says so when there is no such topic', async () => {
    const { container } = await open('#/dsa/pancake');
    expect(screen.getByText(/no page called “pancake”/)).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("offers a reload when the page can't be downloaded", async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const failed = new Promise<never>((_resolve, reject) => {
      setTimeout(() => reject(new Error('Offline')));
    });
    const { container } = await act(async () =>
      render(
        <LoadBoundary>
          <DsaSection route={{ screen: 'topic', topicId: 'stack' }} loadContent={() => failed} />
        </LoadBoundary>,
      ),
    );
    expect(await screen.findByRole('button', { name: 'Reload' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
    vi.restoreAllMocks();
  });
});
