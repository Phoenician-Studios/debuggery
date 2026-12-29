import { act } from '@testing-library/react';
import { saveIsScored } from '../scored-rounds/scoredChoice.ts';
import type { KeyValueStore } from '../storage/store.ts';

/** Chooses practice or a score in another tab, which this one hears of from the browser. */
export function chooseElsewhere(store: KeyValueStore, isScored: boolean): void {
  saveIsScored(store, isScored);
  act(() => void window.dispatchEvent(new StorageEvent('storage')));
}
