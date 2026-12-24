import type { ReactNode } from 'react';
import { databaseQueries, type Design } from './design.ts';
import { Hall } from './Hall.tsx';
import { Places } from './Places.tsx';
import type { Sample } from './simulate.ts';
import { requestsPerServer } from './timings.ts';
import { claimWording } from './wording.ts';
import { count, percent } from './words.ts';

interface SystemDiagramProps {
  design: Design;
  /** How it's doing at one moment. Left out, the diagram shows only what's there. */
  sample?: Sample | undefined;
}

/** The design as a row of boxes, each with a picture of the room it has and how much is in use. */
export function SystemDiagram({ design, sample }: SystemDiagramProps) {
  const { servers, database, letInPerMinute } = design;
  return (
    <ol className="system" aria-label="The design, in the order a request passes through it">
      <Box name="Customers" setup="Come as soon as the sale starts">
        {sample && <State>{count(sample.arrivals)} came in these 10 seconds</State>}
      </Box>
      {letInPerMinute !== null && (
        <Box name="Waiting room" setup={`Lets in ${count(letInPerMinute)} a minute`}>
          {sample && <State>{count(sample.inWaitingRoom)} waiting outside</State>}
        </Box>
      )}
      <Box
        name={servers === 1 ? '1 server' : `${servers} servers`}
        setup={mapSetup(design)}
        isSwamped={isSwamped(sample?.serversBusy)}
      >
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
        {sample && (
          <State>
            {percent(sample.serversBusy)} busy, {count(sample.waitingForServers)} waiting
            {sample.serversUp < servers && `, ${sample.serversUp} still up`}
          </State>
        )}
        {sample && design.mapAgeSeconds > 0 && sample.mapsSent > 0 && (
          <State>
            {count(sample.mapsFromCopy)} of {count(sample.mapsSent)} seat maps came from a copy
          </State>
        )}
      </Box>
      <Box
        name="Database"
        setup={`${databaseQueries[database]} queries at a time`}
        isSwamped={isSwamped(sample?.databaseBusy)}
      >
        <Places count={databaseQueries[database]} busy={sample?.databaseBusy} />
        {sample && (
          <State>
            {percent(sample.databaseBusy)} busy, {count(sample.waitingForDatabase)} waiting
          </State>
        )}
      </Box>
      <Box name="Seats" setup={`${claimWording[design.claim]}. ${holdSetup(design)}`}>
        <Hall sold={sample?.seatsSold ?? 0} held={sample?.seatsHeld ?? 0} hasKey={!!sample} />
      </Box>
    </ol>
  );
}

interface BoxProps {
  name: string;
  setup: string;
  isSwamped?: boolean;
  children: ReactNode;
}

function Box({ name, setup, isSwamped = false, children }: BoxProps) {
  return (
    <li className="system__box" data-swamped={isSwamped}>
      <h3>{name}</h3>
      <p>{setup}</p>
      {children}
    </li>
  );
}

function State({ children }: { children: ReactNode }) {
  return <p className="system__state">{children}</p>;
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
