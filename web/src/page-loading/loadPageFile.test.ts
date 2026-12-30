import { describe, expect, it, vi } from 'vitest';
import { NotLoaded } from '../notLoaded.ts';
import { loadPageFile, type PageHost } from './loadPageFile.ts';

function createHost(overrides: Partial<Omit<PageHost, 'reload'>> = {}) {
  const stored = new Map<string, string>();
  return {
    storage: {
      getItem: (key: string) => stored.get(key) ?? null,
      setItem: (key: string, value: string) => void stored.set(key, value),
      removeItem: (key: string) => void stored.delete(key),
    },
    address: () => '/#/learn',
    isOnline: () => true,
    ...overrides,
    reload: vi.fn<() => void>(),
  };
}

const gone = () => Promise.reject(new TypeError('Failed to fetch'));
const found = () => Promise.resolve('the page');

/** Starts a load that ends in a reload, which never settles. */
async function loadUntilReload(name: string, host: ReturnType<typeof createHost>) {
  const settled = vi.fn();
  loadPageFile(name, gone, host).then(settled, settled);
  await vi.waitFor(() => expect(host.reload).toHaveBeenCalled());
  expect(settled).not.toHaveBeenCalled();
  host.reload.mockClear();
}

describe('loadPageFile', () => {
  it('returns the file without reloading', async () => {
    const host = createHost();
    await expect(loadPageFile('learn', found, host)).resolves.toBe('the page');
    expect(host.reload).not.toHaveBeenCalled();
  });

  it('reloads once, then passes the error on', async () => {
    const host = createHost();
    await loadUntilReload('learn', host);
    await expect(loadPageFile('learn', gone, host)).rejects.toMatchObject({
      name: 'NotLoaded',
      cause: expect.objectContaining({ message: 'Failed to fetch' }),
    });
    expect(host.reload).not.toHaveBeenCalled();
  });

  it('counts each file on its own', async () => {
    const host = createHost();
    await loadUntilReload('learn', host);
    await loadUntilReload('problems', host);
  });

  it('can reload again after the file has loaded, for the next update', async () => {
    const host = createHost();
    await loadUntilReload('learn', host);
    await loadPageFile('learn', found, host);
    await loadUntilReload('learn', host);
  });

  it("doesn't reload while offline, and still can once the connection is back", async () => {
    const host = createHost();
    await expect(loadPageFile('learn', gone, { ...host, isOnline: () => false })).rejects.toThrow(
      NotLoaded,
    );
    expect(host.reload).not.toHaveBeenCalled();
    await loadUntilReload('learn', host);
  });

  it("doesn't reload the page the player went to in the meantime", async () => {
    let address = '/#/learn';
    const host = createHost({ address: () => address });
    const loading = loadPageFile('learn', gone, host);
    address = '/#/problems';
    await expect(loading).rejects.toThrow(NotLoaded);
    expect(host.reload).not.toHaveBeenCalled();
  });

  it("never reloads when the browser blocks storage, because it couldn't stop at one", async () => {
    const blocked = () => {
      throw new DOMException('Blocked', 'SecurityError');
    };
    const host = createHost({
      storage: { getItem: blocked, setItem: blocked, removeItem: blocked },
    });
    await expect(loadPageFile('learn', gone, host)).rejects.toThrow(NotLoaded);
    await expect(loadPageFile('learn', found, host)).resolves.toBe('the page');
    expect(host.reload).not.toHaveBeenCalled();
  });
});
