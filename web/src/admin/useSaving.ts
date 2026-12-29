import { useState } from 'react';

/** Saves one change at a time, and remembers whether the last one failed. */
export function useSaving() {
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle');

  // The button isn't disabled while it saves, because that drops the focus.
  async function save(request: () => Promise<boolean>, onSaved: () => void) {
    if (state === 'saving') return;
    setState('saving');
    const isSaved = await request();
    setState(isSaved ? 'idle' : 'failed');
    if (isSaved) onSaved();
  }

  return { hasFailed: state === 'failed', save };
}
