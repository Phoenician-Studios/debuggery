import { afterEach, describe, expect, it, vi } from 'vitest';
import { browserStore, inMemoryStore, keepingFailedWrites } from './store.ts';

describe('browserStore', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('falls back to memory when the browser blocks localStorage', () => {
    vi.stubGlobal('window', {
      get localStorage(): Storage {
        throw new Error('SecurityError');
      },
    });
    const store = browserStore();
    store.setItem('key', 'value');
    expect(store.getItem('key')).toBe('value');
  });
});

describe('keepingFailedWrites', () => {
  function storageWithRoom() {
    const storage = inMemoryStore();
    const state = { isFull: false };
    const store = keepingFailedWrites({
      getItem: (key) => storage.getItem(key),
      setItem: (key, value) => {
        if (state.isFull) throw new DOMException('Full', 'QuotaExceededError');
        storage.setItem(key, value);
      },
      removeItem: (key) => storage.removeItem(key),
    });
    return { storage, state, store };
  }

  it('reads back what there was no room to store', () => {
    const { storage, state, store } = storageWithRoom();
    store.setItem('scores', 'old');
    state.isFull = true;
    store.setItem('scores', 'new');
    expect(store.getItem('scores')).toBe('new');
    expect(storage.getItem('scores')).toBe('old');
  });

  it('goes back to the stored value once another tab changes it', () => {
    const { storage, state, store } = storageWithRoom();
    state.isFull = true;
    store.setItem('scores', 'unsaved');
    storage.setItem('scores', 'from another tab');
    expect(store.getItem('scores')).toBe('from another tab');
  });

  it('stores normally again when there is room', () => {
    const { storage, state, store } = storageWithRoom();
    state.isFull = true;
    store.setItem('scores', 'unsaved');
    state.isFull = false;
    store.setItem('scores', 'saved');
    expect(store.getItem('scores')).toBe('saved');
    expect(storage.getItem('scores')).toBe('saved');
  });

  it('lists and removes a value that there was no room for', () => {
    const { state, store } = storageWithRoom();
    state.isFull = true;
    store.setItem('scores', 'unsaved');
    expect(store.keys()).toContain('scores');
    store.removeItem('scores');
    expect(store.keys()).not.toContain('scores');
    expect(store.getItem('scores')).toBeNull();
  });
});
