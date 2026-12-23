import type { Design } from './design.ts';
import { databaseQueries } from './design.ts';
import type { Sample } from './simulate.ts';
import { seatCount } from './evening.ts';
import { claimWording } from './wording.ts';
import { count, percent } from './words.ts';

interface Box {
  name: string;
  setup: string;
  /** From 0 to 1. Boxes that can't fill up have none. */
  busy?: number;
  state?: string;
}

/** The design as a row of boxes. With a sample, each one shows how it's doing at that moment. */
export function SystemDiagram({ design, sample }: { design: Design; sample?: Sample | undefined }) {
  return (
    <ol className="system" aria-label="The design, in the order a request passes through it">
      {boxesOf(design, sample).map(({ name, setup, busy, state }) => (
        <li key={name} className="system__box" data-swamped={busy !== undefined && busy > 0.95}>
          <h3>{name}</h3>
          <p>{setup}</p>
          {busy !== undefined && (
            <span className="system__meter" aria-hidden="true">
              <span style={{ inlineSize: `${busy * 100}%` }} />
            </span>
          )}
          {state && <p className="system__state">{state}</p>}
        </li>
      ))}
    </ol>
  );
}

function boxesOf(design: Design, sample?: Sample): Box[] {
  const { servers, database, mapAgeSeconds, letInPerMinute, claim, holdMinutes } = design;
  const boxes: Box[] = [];
  if (letInPerMinute !== null) {
    boxes.push({
      name: 'Waiting room',
      setup: `Lets in ${count(letInPerMinute)} a minute`,
      ...(sample && { state: `${count(sample.inWaitingRoom)} waiting outside` }),
    });
  }
  boxes.push(
    {
      name: servers === 1 ? '1 server' : `${servers} servers`,
      setup:
        mapAgeSeconds === 0
          ? 'Read the map every time'
          : `Keep the map for ${mapAgeSeconds === 1 ? 'a second' : `${mapAgeSeconds} seconds`}`,
      ...(sample && {
        busy: sample.serversBusy,
        state: `${percent(sample.serversBusy)} busy, ${count(sample.waitingForServers)} waiting${
          sample.serversUp < servers ? `, ${sample.serversUp} still up` : ''
        }`,
      }),
    },
    {
      name: 'Database',
      setup: `${databaseQueries[database]} queries at a time`,
      ...(sample && {
        busy: sample.databaseBusy,
        state: `${percent(sample.databaseBusy)} busy, ${count(sample.waitingForDatabase)} waiting`,
      }),
    },
    {
      name: 'Seats',
      setup: `${claimWording[claim]}. ${
        holdMinutes === null
          ? 'Kept until paid for'
          : `Kept for ${holdMinutes === 1 ? 'a minute' : `${holdMinutes} minutes`}`
      }`,
      ...(sample && {
        state: `${count(sample.seatsSold)} sold, ${count(sample.seatsHeld)} held, ${count(
          seatCount - sample.seatsSold - sample.seatsHeld,
        )} free`,
      }),
    },
  );
  return boxes;
}
