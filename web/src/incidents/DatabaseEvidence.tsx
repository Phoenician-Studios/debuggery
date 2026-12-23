import { PinButton } from './PinButton.tsx';
import { cellText, rowPin, type PinBoard } from './pins.ts';
import type { EvidenceTable } from './recording.ts';

interface DatabaseEvidenceProps {
  tables: readonly EvidenceTable[];
  pinBoard: PinBoard;
}

export function DatabaseEvidence({ tables, pinBoard }: DatabaseEvidenceProps) {
  return (
    <>
      <p className="evidence__about">
        What was saved. Numbers like F-2041 connect a row in one table to rows in the others.
      </p>
      {tables.map((table) => (
        <section key={table.name} className="data-table">
          <h3 id={`table-${table.name}`}>{table.name}</h3>
          <p>{table.about}</p>
          {/* Focusable, so a keyboard can scroll a table that's wider than the screen. */}
          <div
            className="data-table__scroll"
            role="region"
            aria-labelledby={`table-${table.name}`}
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  <th scope="col">
                    <span className="visually-hidden">Pin</span>
                  </th>
                  {table.columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => {
                  const pin = rowPin(table, row);
                  return (
                    <tr key={pin.id} data-pinned={pinBoard.isPinned(pin.id)}>
                      <td>
                        <PinButton
                          isPinned={pinBoard.isPinned(pin.id)}
                          what={`${table.name} row ${cellText(row[0] ?? null)}`}
                          onClick={() => pinBoard.toggle(pin)}
                        />
                      </td>
                      {row.map((value, index) => (
                        <td key={table.columns[index]} data-empty={value === null}>
                          {cellText(value)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
