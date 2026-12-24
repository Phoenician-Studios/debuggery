import { CodeText } from '../bug-hunt/CodeText.tsx';
import './diff.css';
import type { FileDiff } from './fileDiff.ts';
import { FileTab } from './FileTab.tsx';

const kinds: Record<string, { name: string; spoken?: string }> = {
  '+': { name: 'added', spoken: 'Added: ' },
  '-': { name: 'removed', spoken: 'Removed: ' },
  '@': { name: 'place' },
};

/** One file's changes, with a line's sign and its color saying the same thing. */
export function DiffView({ diff }: { diff: FileDiff }) {
  return (
    <figure className="code-file">
      <figcaption>
        <FileTab name={diff.path} />
      </figcaption>
      <ol className="code-file__lines">
        {diff.lines.map((line, index) => {
          const sign = line.charAt(0);
          const kind = kinds[sign];
          return (
            <li key={index} className="diff-line" data-kind={kind?.name}>
              <span className="diff-line__sign" aria-hidden="true">
                {kind?.name === 'place' ? '' : sign}
              </span>
              {kind?.spoken && <span className="visually-hidden">{kind.spoken}</span>}
              <code>
                <CodeText text={kind?.name === 'place' ? '⋯' : line.slice(1)} />
              </code>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
