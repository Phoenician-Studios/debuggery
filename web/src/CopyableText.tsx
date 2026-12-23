import { useState } from 'react';

interface CopyableTextProps {
  text: string;
  /** A shorter version to show. The full text appears if it can't be copied. */
  preview?: string;
  /** Names the text for screen readers. */
  label: string;
  buttonName?: string;
  copiedMessage?: string;
}

type CopyStatus = 'idle' | 'copied' | 'failed';

/** Text with a button that copies it. */
export function CopyableText({
  text,
  preview = text,
  label,
  buttonName = 'Copy result',
  copiedMessage = 'Copied.',
}: CopyableTextProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <div className="copyable">
      <pre className="copyable__text" aria-label={label}>
        {status === 'failed' ? text : preview}
      </pre>
      <button type="button" className="button button--quiet" onClick={() => void copy()}>
        {buttonName}
      </button>
      <span role="status" className="copyable__status">
        {status === 'copied' && copiedMessage}
        {status === 'failed' && 'Couldn’t copy it. Select the text and copy it yourself.'}
      </span>
    </div>
  );
}
