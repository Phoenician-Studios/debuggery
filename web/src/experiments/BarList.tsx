type Tone = 'plain' | 'good' | 'bad';

interface BarListProps {
  caption: string;
  /** What the parts of every bar stand for, in order. */
  parts: readonly { name: string; tone: Tone }[];
  rows: readonly {
    name: string;
    sizes: readonly number[];
    /** The number to read beside the bar. */
    note: string;
  }[];
}

/** A few bars under each other, each split into the same parts. */
export function BarList({ caption, parts, rows }: BarListProps) {
  const longest = Math.max(1, ...rows.map(({ sizes }) => total(sizes)));
  return (
    <figure className="bar-list">
      <figcaption>
        {caption}
        <span className="bar-list__keys" aria-hidden="true">
          {parts.map(({ name, tone }) => (
            <span key={name} className="bar-list__key" data-tone={tone}>
              {name}
            </span>
          ))}
        </span>
      </figcaption>
      <ol>
        {rows.map(({ name, sizes, note }) => (
          <li key={name}>
            <span>{name}</span>
            <span className="bar-list__bar" aria-hidden="true">
              {parts.map(({ name: part, tone }, index) => {
                const size = sizes[index] ?? 0;
                if (size === 0) return null;
                return (
                  <span
                    key={part}
                    data-tone={tone}
                    style={{ width: `${(size / longest) * 100}%` }}
                  />
                );
              })}
            </span>
            <span className="bar-list__note">{note}</span>
            <span className="visually-hidden">
              {parts
                .map(
                  (part, index) => `${part.name}: ${(sizes[index] ?? 0).toLocaleString('en-US')}`,
                )
                .join(', ')}
            </span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

const total = (sizes: readonly number[]) => sizes.reduce((sum, size) => sum + size, 0);
