import type { Table } from './report.ts';

export function DatabaseTables({ tables }: { tables: readonly Table[] }) {
  return (
    <>
      <p className="evidence__about">
        What was saved by the end of the evening. Seat 3-14 is the 14th seat in row 3.
      </p>
      {tables.map(({ name, about, columns, rows }) => (
        <section key={name} className="data-table">
          <h3 id={`table-${name}`}>{name}</h3>
          <p>{about}</p>
          <div
            className="data-table__scroll"
            role="region"
            aria-labelledby={`table-${name}`}
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.join(' ')}>
                    {row.map((value, index) => (
                      <td key={columns[index]} data-empty={value === null}>
                        {value ?? 'null'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </>
  );
}
