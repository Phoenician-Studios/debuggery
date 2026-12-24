import type { Table } from './report.ts';

export function DatabaseTables({ about, tables }: { about: string; tables: readonly Table[] }) {
  return (
    <>
      <p className="evidence__about">{about}</p>
      {tables.map(({ name, about: aboutTable, columns, rows }) => (
        <section key={name} className="data-table">
          <h3 id={`table-${name}`}>{name}</h3>
          <p>{aboutTable}</p>
          {rows.length === 0 ? (
            <p>0 rows</p>
          ) : (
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
          )}
        </section>
      ))}
    </>
  );
}
