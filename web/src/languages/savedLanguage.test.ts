import { describe, expect, it } from 'vitest';
import { inMemoryStore } from '../bug-hunt/progress.ts';
import { languageKey, readSavedLanguage, saveLanguage } from './savedLanguage.ts';

describe('the saved language', () => {
  it('is TypeScript until the reader chooses another', () => {
    const store = inMemoryStore();
    expect(readSavedLanguage(store)).toBe('typescript');
    saveLanguage(store, 'python');
    expect(readSavedLanguage(store)).toBe('python');
  });

  it('falls back to TypeScript when the stored value is unknown', () => {
    const store = inMemoryStore();
    store.setItem(languageKey, 'cobol');
    expect(readSavedLanguage(store)).toBe('typescript');
  });
});
