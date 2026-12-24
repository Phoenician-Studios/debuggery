import './estimate.css';
interface EstimateTableProps {
  /** What the numbers are, such as "Requests a second". */
  unit: string;
  rows: readonly { name: string; estimate: string; sum: string; measured: string }[];
  /** Why the run came out differently from the sum. */
  why: string;
}

/** The player's estimate next to what a rush measured. */
export function EstimateTable({ unit, rows, why }: EstimateTableProps) {
  return (
    <section className="estimate-check" aria-labelledby="estimate-heading">
      <h3 id="estimate-heading">Your estimate and this run</h3>
      <div
        className="estimate-check__scroll"
        role="region"
        aria-label="Estimate and run"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              <th scope="col">{unit}</th>
              <th scope="col">You</th>
              <th scope="col">The sum</th>
              <th scope="col">This run</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ name, estimate, sum, measured }) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{estimate}</td>
                <td>{sum}</td>
                <td>{measured}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>{why}</p>
    </section>
  );
}
