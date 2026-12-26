import { Fragment } from 'react';
import type { AdminTotals } from '../../../shared/adminTotals.ts';
import { formatCount } from './formats.ts';
import { playReport, type PlayReport, type PlayRow } from './playReport.ts';
import { TotalsTable } from './TotalsTable.tsx';

const columns = [
  { title: 'Title' },
  { title: 'Starts', isNumber: true },
  { title: 'Solves', isNumber: true },
  { title: 'Share solved' },
];

export function PlayTotals({ plays }: Pick<AdminTotals, 'plays'>) {
  const { played, notStarted } = playReport(plays);
  return (
    <section className="play-totals" aria-labelledby="plays-heading">
      <h2 id="plays-heading">Plays</h2>
      <p className="admin-note">
        A browser counts once for each thing it starts, and once when it solves it. Somebody with
        two browsers counts twice, and so does somebody who clears their browser’s data. Anyone can
        send the site a made-up play, so read these as a hint.
      </p>
      {played.length === 0 ? (
        <p>Nothing has been played yet.</p>
      ) : (
        <>
          <TotalsTable name="Plays" columns={columns}>
            {played.map((row) => (
              <Row key={row.id} {...row} />
            ))}
          </TotalsTable>
          <NotStarted sections={notStarted} />
        </>
      )}
    </section>
  );
}

function Row({ title, section, href, starts, solves, percentSolved }: PlayRow) {
  return (
    <tr>
      <th scope="row">
        {href ? <a href={href}>{title}</a> : title}{' '}
        <span className="play-totals__section">{section ?? 'No longer on the site'}</span>
      </th>
      <td className="totals-table__number">{formatCount(starts)}</td>
      <td className="totals-table__number">{formatCount(solves)}</td>
      <td>{percentSolved === null ? '–' : <ShareSolved percent={percentSolved} />}</td>
    </tr>
  );
}

function ShareSolved({ percent }: { percent: number }) {
  return (
    <span className="share-solved">
      <span>{percent}%</span>
      <span className="share-solved__bar" aria-hidden="true">
        <span style={{ width: `${Math.min(percent, 100)}%` }} />
      </span>
    </span>
  );
}

function NotStarted({ sections }: { sections: PlayReport['notStarted'] }) {
  const count = sections.reduce((sum, { items }) => sum + items.length, 0);
  if (count === 0) return null;
  return (
    <details className="not-started">
      <summary>{`${count} that nobody has started`}</summary>
      {sections.map(({ section, items }) => (
        <Fragment key={section}>
          <h3>{section}</h3>
          <ul aria-label={section}>
            {items.map(({ id, title, href }) => (
              <li key={id}>
                <a href={href}>{title}</a>
              </li>
            ))}
          </ul>
        </Fragment>
      ))}
    </details>
  );
}
