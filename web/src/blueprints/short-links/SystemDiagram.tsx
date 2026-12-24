import { count, percent } from '../lab/format.ts';
import { Places } from '../lab/Places.tsx';
import { System, SystemBox } from '../lab/SystemBox.tsx';
import type { Design } from './design.ts';
import { secondsPerSample, type Sample } from './simulate.ts';
import { databaseQueries, requestsPerServer } from './timings.ts';
import { codeWording, missWording } from './wording.ts';

interface SystemDiagramProps {
  design: Design;
  /** How it's doing at one moment. Left out, the diagram shows only what's there. */
  sample?: Sample | undefined;
  /** Fades the pictures, for a run whose design has changed since. */
  isOutdated?: boolean;
}

/** Enough squares to see the cache fill up. */
const cacheSquares = 20;

/** The design as a row of boxes, each with a picture of the room it has and how much is in use. */
export function SystemDiagram({ design, sample, isOutdated = false }: SystemDiagramProps) {
  const { servers, cachedLinks, onMiss, codeLength, codes } = design;
  return (
    <System isOutdated={isOutdated}>
      <SystemBox name="Listeners" setup="Click short links">
        {sample && (
          <p>
            {count(sample.requests)} requests in these {secondsPerSample} seconds
          </p>
        )}
      </SystemBox>
      <SystemBox
        name={servers === 1 ? '1 server' : `${servers} servers`}
        setup="Look up the code, and send the browser on"
        busy={sample?.serversBusy}
        picture={
          <div className="racks">
            {Array.from({ length: servers }, (_, server) => (
              <Places key={server} count={requestsPerServer} busy={sample?.serversBusy} />
            ))}
          </div>
        }
      >
        {sample && (
          <p>
            {percent(sample.serversBusy)} busy, {count(sample.waitingForServers)} waiting
          </p>
        )}
      </SystemBox>
      <SystemBox
        name="Cache"
        setup={cacheSetup(design)}
        picture={
          cachedLinks > 0 && (
            <Places count={cacheSquares} busy={sample && sample.linksInCache / cachedLinks} />
          )
        }
      >
        {sample && cachedLinks > 0 && (
          <p>
            Had {percent(sample.lookups === 0 ? 0 : sample.lookupsFromCache / sample.lookups)} of
            the links. {count(sample.linksInCache)} in it now
          </p>
        )}
      </SystemBox>
      <SystemBox
        name="Database"
        setup={`${databaseQueries} queries at a time. ${missWording[onMiss]}`}
        busy={sample?.databaseBusy}
        picture={<Places count={databaseQueries} busy={sample?.databaseBusy} />}
      >
        {sample && (
          <p>
            {percent(sample.databaseBusy)} busy, {count(sample.waitingForDatabase)} waiting
          </p>
        )}
      </SystemBox>
      <SystemBox name="New links" setup={`${codeLength} characters. ${codeWording[codes]}`}>
        {sample && (
          <p>
            {count(sample.linksSaved)} saved so far, {count(sample.linksLost)} lost
          </p>
        )}
      </SystemBox>
    </System>
  );
}

function cacheSetup({ cachedLinks, keepSeconds }: Design): string {
  if (cachedLinks === 0) return 'None. Every click reads the database';
  const time = keepSeconds === 1 ? 'a second' : `${count(keepSeconds)} seconds`;
  return `Room for ${count(cachedLinks)} links, each kept for ${time}`;
}
