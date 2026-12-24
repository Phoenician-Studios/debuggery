import type { ColoredLine } from './coloredLine.ts';
import { ColoredText } from './ColoredText.tsx';
import { hangOf } from './hang.ts';

interface CodeViewerProps {
  label: string;
  lines: readonly ColoredLine[];
}

/**
 * Code to read, colored like the editor. It's plain text on the page, so the browser's search
 * and a screen reader find every line. Long lines wrap further in than they start, so there's nothing to scroll
 * sideways.
 */
export function CodeViewer({ label, lines }: CodeViewerProps) {
  return (
    <pre className="code-viewer" role="group" aria-label={label}>
      <code>
        {lines.map((line, index) => (
          <span
            key={index}
            className="code-viewer__line"
            style={{ '--hang': hangOf(line.map(([text]) => text).join('')) }}
          >
            <ColoredText line={line} />
            {'\n'}
          </span>
        ))}
      </code>
    </pre>
  );
}
