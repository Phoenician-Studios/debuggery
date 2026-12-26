import type { ReactNode } from 'react';

interface TotalsTableProps {
  name: string;
  columns: readonly { title: string; isNumber?: boolean }[];
  /** The rows of the body. */
  children: ReactNode;
}

export function TotalsTable({ name, columns, children }: TotalsTableProps) {
  return (
    // Focusable, so that a keyboard can scroll it sideways when it doesn't fit.
    <div className="totals-table" role="group" aria-label={name} tabIndex={0}>
      <table aria-label={name}>
        <thead>
          <tr>
            {columns.map(({ title, isNumber }) => (
              <th key={title} scope="col" className={isNumber ? 'totals-table__number' : undefined}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
