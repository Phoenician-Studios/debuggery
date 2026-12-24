import { hangOf } from './hang.ts';
import './output.css';

/** The line a database draws under the names of its columns. */
const ruler = /^[-+]{4,}$/;

/**
 * What the code printed. A line that doesn't fit wraps further in than it started, because the
 * indentation can mean something, as it does in a query plan.
 */
export function Output({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <pre className="output">
      {lines.map((line, index) => (
        <span
          key={index}
          className={ruler.test(line) ? 'output__line output__line--ruler' : 'output__line'}
          style={{ '--hang': hangOf(line) }}
        >
          {line}
          {index < lines.length - 1 && '\n'}
        </span>
      ))}
    </pre>
  );
}
