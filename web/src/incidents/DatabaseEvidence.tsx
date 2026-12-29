import type { EvidenceTable } from '../catalog/incidentRecording.ts';
import { WideTable } from '../evidence/WideTable.tsx';
import type { Following } from './following.ts';
import { NamedText } from './NamedText.tsx';
import { rowMentions } from './names.ts';
import { PinButton } from './PinButton.tsx';
import { cellText, rowPin, type PinBoard } from './pins.ts';

interface DatabaseEvidenceProps {
  about: string;
  tables: readonly EvidenceTable[];
  pinBoard: PinBoard;
  following: Following;
}

export function DatabaseEvidence({ about, tables, pinBoard, following }: DatabaseEvidenceProps) {
  return (
    <>
      <p className="evidence__about">{about}</p>
      {tables.map((table) => (
        <section key={table.name} className="data-table">
          <h3 id={`table-${table.name}`}>{table.name}</h3>
          <p>{table.about}</p>
          <WideTable labelledBy={`table-${table.name}`}>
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
                  <tr
                    key={pin.id}
                    data-pinned={pinBoard.isPinned(pin.id)}
                    data-followed={
                      following.current !== null && rowMentions(row, following.current)
                    }
                  >
                    <td>
                      <PinButton
                        isPinned={pinBoard.isPinned(pin.id)}
                        what={`${table.name} row ${cellText(row[0] ?? null)}`}
                        onClick={() => pinBoard.toggle(pin)}
                      />
                    </td>
                    {row.map((value, index) => (
                      <td key={table.columns[index]} data-empty={value === null}>
                        {typeof value === 'string' ? (
                          <NamedText text={value} following={following} />
                        ) : (
                          cellText(value)
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </WideTable>
        </section>
      ))}
    </>
  );
}
