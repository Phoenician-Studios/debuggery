import { act } from '@testing-library/react';
import type { KeyValueStore } from '../bug-hunt/progress.ts';
import { saveIsScored } from '../bug-hunt/scoredChoice.ts';

/** Chooses practice or a score in another tab, which this one hears of from the browser. */
export function chooseElsewhere(store: KeyValueStore, isScored: boolean): void {
  saveIsScored(store, isScored);
  act(() => void window.dispatchEvent(new StorageEvent('storage')));
}
