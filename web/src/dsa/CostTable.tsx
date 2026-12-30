import type { TopicSpec } from '../catalog/topicSpec.ts';

/** What each operation costs, with a column for each way to build the structure. */
export function CostTable({ topic }: { topic: TopicSpec }) {
  return (
    // Focusable, so that a keyboard can scroll it sideways when it doesn't fit.
    <div className="cost-table" role="region" aria-label="Cost of each operation" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th scope="col">Operation</th>
            {topic.builds.map(({ id, title }) => (
              <th key={id} scope="col">
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {topic.costs.map(({ operation, costs, why }) => (
            <tr key={operation}>
              <th scope="row">
                {operation}
                <span className="cost-table__why">{why}</span>
              </th>
              {costs.map((cost, index) => (
                <td key={index}>{cost}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
