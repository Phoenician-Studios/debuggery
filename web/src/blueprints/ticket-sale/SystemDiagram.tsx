import { count, percent } from '../lab/format.ts';
import { Places } from '../lab/Places.tsx';
import { System, SystemBox } from '../lab/SystemBox.tsx';
import { databaseQueries, type Design } from './design.ts';
import { Hall, HallKey } from './Hall.tsx';
import type { Sample } from './simulate.ts';
import { requestsPerServer } from './timings.ts';
import { claimWording } from './wording.ts';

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
    <System isOutdated={isOutdated}>
      <SystemBox name="Customers" setup="Come as soon as the sale starts">
        {sample && <p>{count(sample.arrivals)} came in these 10 seconds</p>}
      </SystemBox>
      {letInPerMinute !== null && (
        <SystemBox name="Waiting room" setup={`Lets in ${count(letInPerMinute)} a minute`}>
          {sample && <p>{count(sample.inWaitingRoom)} waiting outside</p>}
        </SystemBox>
      )}
      <SystemBox
        name={servers === 1 ? '1 server' : `${servers} servers`}
        setup={mapSetup(design)}
        busy={sample?.serversBusy}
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
      </SystemBox>
      <SystemBox
        name="Database"
        setup={`${databaseQueries[database]} queries at a time`}
        busy={sample?.databaseBusy}
        picture={<Places count={databaseQueries[database]} busy={sample?.databaseBusy} />}
      >
        {sample && (
          <p>
            {percent(sample.databaseBusy)} busy, {count(sample.waitingForDatabase)} waiting
          </p>
        )}
      </SystemBox>
      <SystemBox
        name="Seats"
        setup={`${claimWording[design.claim]}. ${holdSetup(design)}`}
        picture={<Hall {...seats} />}
      >
        {sample && <HallKey {...seats} />}
      </SystemBox>
    </System>
  );
}

function mapSetup({ mapAgeSeconds }: Design): string {
  if (mapAgeSeconds === 0) return 'Read the map every time';
  return `Keep the map for ${mapAgeSeconds === 1 ? 'a second' : `${mapAgeSeconds} seconds`}`;
}

function holdSetup({ holdMinutes }: Design): string {
  if (holdMinutes === null) return 'Kept until paid for';
  return `Kept for ${holdMinutes === 1 ? 'a minute' : `${holdMinutes} minutes`}`;
}
