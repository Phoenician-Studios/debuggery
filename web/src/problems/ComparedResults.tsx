import { useId } from 'react';
import type { ComparedTable, TableComparison } from '../runner/project.ts';

/** The rows a query should have returned beside the ones it did, with the differences marked. */
export function ComparedResults({
  comparison: { expected, received },
}: {
  comparison: TableComparison;
}) {
  return (
    <div className="compared-results">
      <Rows title="Expected" kind="expected" table={expected} mark="not in your result" />
      <Rows title="Your query returned" kind="received" table={received} mark="wrong" />
    </div>
  );
}

interface RowsProps {
  title: string;
  kind: 'expected' | 'received';
  table: ComparedTable;
  /** What a screen reader says after a value that's marked. */
  mark: string;
}

function Rows({ title, kind, table: { columns, rows, rowsLeft }, mark }: RowsProps) {
  const titleId = useId();
  return (
    <div className="compared-results__side" data-kind={kind}>
      <p id={titleId}>{title}</p>
      <table aria-labelledby={titleId}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ values, differs }, row) => (
            <tr key={row}>
              {values.map((value, column) => (
                <td key={column} data-differs={differs[column]} data-empty={value === null}>
                  <span className="compared-results__value">{value ?? 'null'}</span>
                  {differs[column] && (
                    <>
                      {' '}
                      <span className="visually-hidden">({mark})</span>
                    </>
                  )}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} data-empty>
                No rows
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {rowsLeft > 0 && (
        <p>
          and {rowsLeft.toLocaleString('en-US')} more {rowsLeft === 1 ? 'row' : 'rows'}
        </p>
      )}
    </div>
  );
}
