import type { ReactNode } from 'react';
import { databaseQueries, type Design } from './design.ts';
import { Hall, HallKey } from './Hall.tsx';
import { Places } from './Places.tsx';
import type { Sample } from './simulate.ts';
import { requestsPerServer } from './timings.ts';
import { claimWording } from './wording.ts';
import { count, percent } from './words.ts';

interface SystemDiagramProps {
  design: Design;
  /** How it's doing at one moment. Left out, the diagram shows only what's there. */
  sample?: Sample | undefined;
  /** Fades the pictures, for a run whose design has changed since. */
  isOutdated?: boolean;
}

/** The design as a row of boxes, each with a picture of the room it has and how much is in use. */
export function SystemDiagram({ design, sample, isOutdated = false }: SystemDiagramProps) {
  const { servers, database, letInPerMinute } = design;
  const seats = { sold: sample?.seatsSold ?? 0, held: sample?.seatsHeld ?? 0 };
  return (
    <ol
      className="system"
      data-outdated={isOutdated}
      aria-label="The design, in the order a request passes through it"
    >
      <Box name="Customers" setup="Come as soon as the sale starts">
        {sample && <p>{count(sample.arrivals)} came in these 10 seconds</p>}
      </Box>
      {letInPerMinute !== null && (
        <Box name="Waiting room" setup={`Lets in ${count(letInPerMinute)} a minute`}>
          {sample && <p>{count(sample.inWaitingRoom)} waiting outside</p>}
        </Box>
      )}
      <Box
        name={servers === 1 ? '1 server' : `${servers} servers`}
        setup={mapSetup(design)}
        isSwamped={isSwamped(sample?.serversBusy)}
        picture={
          <div className="racks">
            {Array.from({ length: servers }, (_, server) => (
              <Places
                key={server}
                count={requestsPerServer}
                busy={sample?.serversBusy}
                isDown={sample !== undefined && server >= sample.serversUp}
              />
            ))}
          </div>
        }
      >
        {sample && (
          <p>
            {percent(sample.serversBusy)} busy, {count(sample.waitingForServers)} waiting
            {sample.serversUp < servers && `, ${sample.serversUp} still up`}
          </p>
        )}
        {sample && design.mapAgeSeconds > 0 && sample.mapsSent > 0 && (
          <p>
            {count(sample.mapsFromCopy)} of {count(sample.mapsSent)} seat maps came from a copy
          </p>
        )}
      </Box>
      <Box
        name="Database"
        setup={`${databaseQueries[database]} queries at a time`}
        isSwamped={isSwamped(sample?.databaseBusy)}
        picture={<Places count={databaseQueries[database]} busy={sample?.databaseBusy} />}
      >
        {sample && (
          <p>
            {percent(sample.databaseBusy)} busy, {count(sample.waitingForDatabase)} waiting
          </p>
        )}
      </Box>
      <Box
        name="Seats"
        setup={`${claimWording[design.claim]}. ${holdSetup(design)}`}
        picture={<Hall {...seats} />}
      >
        {sample && <HallKey {...seats} />}
      </Box>
    </ol>
  );
}

interface BoxProps {
  name: string;
  setup: string;
  isSwamped?: boolean;
  picture?: ReactNode;
  /** How it's doing. */
  children: ReactNode;
}

function Box({ name, setup, isSwamped = false, picture, children }: BoxProps) {
  return (
    <li className="system__box" data-swamped={isSwamped}>
      <div>
        <h3>{name}</h3>
        <p>{setup}</p>
      </div>
      {picture && <div className="system__picture">{picture}</div>}
      <div className="system__state">{children}</div>
    </li>
  );
}

function isSwamped(busy = 0): boolean {
  return busy > 0.95;
}

function mapSetup({ mapAgeSeconds }: Design): string {
  if (mapAgeSeconds === 0) return 'Read the map every time';
  return `Keep the map for ${mapAgeSeconds === 1 ? 'a second' : `${mapAgeSeconds} seconds`}`;
}

function holdSetup({ holdMinutes }: Design): string {
  if (holdMinutes === null) return 'Kept until paid for';
  return `Kept for ${holdMinutes === 1 ? 'a minute' : `${holdMinutes} minutes`}`;
}
