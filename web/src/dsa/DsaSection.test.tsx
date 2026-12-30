// @vitest-environment jsdom
import {
  act,
  cleanup,
  configure,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { inMemoryStore, type ClearableStore } from '../storage/store.ts';
import { currentAddress, useAddress } from '../addresses/currentAddress.ts';
import { routeAt } from '../addresses/route.ts';
import { loadMarks } from '../explain-it/selfMarks.ts';
import { LoadBoundary } from '../practice/LoadBoundary.tsx';
import { runInPlace } from '../runner/runInPlace.ts';
import { expectNoAxeViolations } from '../test/axe.ts';
import { topicHref } from '../addresses/hrefs.ts';
import { required } from '../test/required.ts';
import { SuggesterForTest } from '../test/SuggesterForTest.tsx';
import { topics } from '../catalog/topics.ts';
import DsaSection from './DsaSection.tsx';

// The page loads the editor and draws several of them, which takes a busy machine a while.
configure({ asyncUtilTimeout: 5_000 });
vi.setConfig({ testTimeout: 20_000 });

/** The section as the site shows it, following the address. */
function Section({ store }: { store: ClearableStore }) {
  const route = routeAt(useAddress());
  return (
    <LoadBoundary>
      {(route.screen === 'topics' || route.screen === 'topic') && (
        <DsaSection
          route={route}
          store={store}
          startRun={(project) => ({ result: runInPlace(project), stop: () => undefined })}
        />
      )}
    </LoadBoundary>
  );
}

const goStraightTo = (address: string) => window.history.replaceState(null, '', address);

/** Opens an address and gives its page a chance to load. */
function open(address: string, store = inMemoryStore()) {
  goStraightTo(address);
  return act(async () => render(<Section store={store} />, { wrapper: SuggesterForTest }));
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
    const { container } = await open('/#/dsa');
    expect(
      screen.getByRole('heading', { name: 'Data structures and algorithms in TypeScript' }),
    ).toHaveFocus();
    const algorithms = within(screen.getByRole('region', { name: 'Algorithms' }));
    expect(algorithms.getByRole('link', { name: /Binary search/ })).toBeInTheDocument();
    const listed = topics.filter(({ kind }) => kind !== 'cost');
    expect(screen.getAllByRole('listitem')).toHaveLength(listed.length);
    await expectNoAxeViolations(container);
  });

  it('opens in the language of its address, and switches to another', async () => {
    await open('/#/dsa/java');
    expect(
      screen.getByRole('heading', { name: 'Data structures and algorithms in Java' }),
    ).toBeInTheDocument();
    const stacks = () => screen.getByRole('link', { name: /^Stacks/ });
    expect(stacks()).toHaveAttribute('href', '/dsa/stack#java');

    await userEvent.click(screen.getByRole('radio', { name: /^Python/ }));
    expect(currentAddress()).toBe('/#/dsa/python');
  });

  it('keeps Big O on a list of its own', async () => {
    const { container } = await open('/#/big-o');
    expect(screen.getByRole('heading', { name: 'Big O in TypeScript' })).toHaveFocus();
    const links = screen.getAllByRole('link', { name: / min$/ });
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      topics.filter(({ kind }) => kind === 'cost').map(({ id }) => `/big-o/${id}#typescript`),
    );
    await expectNoAxeViolations(container);
  });
});

describe('a topic', () => {
  it('says it is loading, then opens in TypeScript', async () => {
    goStraightTo('/dsa/stack');
    const { container } = render(<Section store={inMemoryStore()} />);
    expect(screen.getByText('Loading…')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    const heading = await screen.findByRole('heading', { name: 'Stacks' });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(screen.getByRole('radio', { name: /TypeScript/ })).toBeChecked();
    expect(screen.getByRole('heading', { name: 'In TypeScript 7.1' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('leads back to the list in the language it is in', async () => {
    await open('/dsa/trie#java');
    expect(
      await screen.findByRole('link', { name: '← Data structures and algorithms' }),
    ).toHaveAttribute('href', '/#/dsa/java');
  });

  it('switches language, changes the address and remembers the choice', async () => {
    const store = inMemoryStore();
    const { container } = await open('/dsa/stack', store);
    await codeNamed('Linked nodes, in TypeScript');

    await chooseLanguage(/Java/);
    const java = await codeNamed('Linked nodes, in Java');
    expect(within(java).getByRole('group')).toHaveTextContent('record Node<T>');
    expect(within(java).queryByRole('button', { name: 'Run it' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'In Java 27' })).toBeInTheDocument();
    expect(currentAddress()).toBe('/dsa/stack#java');
    expect(screen.getByRole('link', { name: /^Next: / })).toHaveAttribute(
      'href',
      '/dsa/queue#java',
    );
    await expectNoAxeViolations(container);

    cleanup();
    await open('/dsa/queue', store);
    expect(await screen.findByRole('radio', { name: /Java/ })).toBeChecked();
  });

  it('leads somewhere else after the last page', async () => {
    const last = required(topics.at(-1), 'a page');
    await open(topicHref(last));
    expect(await screen.findByText('That was the last one.')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: /^Next in Bug Hunt: / })).toBeInTheDocument();
  });

  it('opens in the language of the address, whatever was used last', async () => {
    const store = inMemoryStore();
    await open('/dsa/stack#java', store);
    await screen.findByRole('radio', { name: /Java/ });
    await chooseLanguage(/Java/);
    cleanup();
    await open('/dsa/stack#python', store);
    expect(await screen.findByRole('radio', { name: /Python/ })).toBeChecked();
  });

  it('runs a TypeScript example', async () => {
    await open('/dsa/queue#typescript');
    const example = await codeNamed('Two stacks, in TypeScript');
    await userEvent.click(within(example).getByRole('button', { name: 'Run it' }));
    expect(await within(example).findByText('Your run prints')).toBeInTheDocument();
    expect(within(example).getByRole('status')).toHaveTextContent(
      'Moving 3 to the other stack Answering Ana',
    );
  });

  it('points from its costs to Big O', async () => {
    await open('/dsa/stack');
    expect(await screen.findByRole('link', { name: 'Start with Big O' })).toHaveAttribute(
      'href',
      '/big-o/reading-big-o',
    );
  });

  it('jumps to a section from the contents', async () => {
    await open('/dsa/stack');
    Element.prototype.scrollIntoView = vi.fn();
    await userEvent.click(await screen.findByRole('button', { name: 'What it costs' }));
    expect(screen.getByRole('heading', { name: 'What it costs' })).toHaveFocus();
  });

  it('ends with the question an interviewer might ask, and keeps how the answer went', async () => {
    const store = inMemoryStore();
    const { container } = await open('/dsa/stack', store);
    Element.prototype.scrollIntoView = vi.fn();
    await userEvent.click(await screen.findByRole('button', { name: 'Explain it' }));
    expect(screen.getByRole('heading', { name: 'Explain it' })).toHaveFocus();
    expect(screen.getByText(/which problems call for a stack/)).toBeInTheDocument();
    await userEvent.click(screen.getByText('What a good answer covers'));
    await userEvent.click(await screen.findByRole('button', { name: 'Yes, most of them' }));
    expect(loadMarks(store).had).toEqual(['topic/stack']);
    await expectNoAxeViolations(container);
  });

  it('leaves the question out for a topic without one', async () => {
    await open('/big-o/memory');
    expect(await screen.findByRole('heading', { name: 'Two examples' })).toBeInTheDocument();
    expect(screen.queryByText('Explain it')).not.toBeInTheDocument();
  });

  it('says so when there is no such topic', async () => {
    const { container } = await open('/dsa/pancake');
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
          <DsaSection
            route={{ screen: 'topic', subject: 'dsa', topicId: 'stack' }}
            loadContent={() => failed}
          />
        </LoadBoundary>,
      ),
    );
    expect(await screen.findByRole('button', { name: 'Reload' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
    vi.restoreAllMocks();
  });
});

describe('a page about costs', () => {
  it('has examples instead of a cost table, and leads back to Big O', async () => {
    const { container } = await open('/big-o/memory');
    expect(await screen.findByRole('heading', { name: 'Two examples' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'What it costs' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: '← Big O' })).toHaveAttribute(
      'href',
      '/#/big-o/typescript',
    );
    await expectNoAxeViolations(container);
  });

  it('redraws the growth chart for the chosen input size', async () => {
    const { container } = await open('/big-o/common-costs');
    const slider = await screen.findByRole('slider', { name: 'Input size' });
    const steps = within(screen.getByRole('region', { name: 'Steps for each cost' }));
    const everyPair = () => steps.getByRole('row', { name: /Compare every pair/ });
    expect(everyPair()).toHaveTextContent('100< 1 ms');

    fireEvent.change(slider, { target: { value: slider.getAttribute('max') } });
    expect(slider).toHaveAttribute('aria-valuetext', '1,000,000 items');
    expect(everyPair()).toHaveTextContent('1 trillion2.8 hours');
    expect(
      screen.getByRole('img', { name: /1,000,000 items\. O\(n²\) and O\(2ⁿ\) leave/ }),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
