import { count, percent } from '../lab/format.ts';
import { Places } from '../lab/Places.tsx';
import { System, SystemBox } from '../lab/SystemBox.tsx';
import type { Design } from './design.ts';
import { secondsPerSample, type Sample } from './simulate.ts';
import { requestsPerServer, servers, timings } from './timings.ts';
import { acknowledgeWording, beforeAnswerWording, handoverWording } from './wording.ts';

interface SystemDiagramProps {
  design: Design;
  /** How it's doing at one moment. Left out, the diagram shows only what's there. */
  sample?: Sample | undefined;
  /** Fades the pictures, for a run whose design has changed since. */
  isOutdated?: boolean;
}

/** The design as a row of boxes, each with a picture of the room it has and how much is in use. */
export function SystemDiagram({ design, sample, isOutdated = false }: SystemDiagramProps) {
  const { beforeAnswer, handover, workers, acknowledge } = design;
  const usesQueue = beforeAnswer !== 'everything';
  return (
    <System isOutdated={isOutdated}>
      <SystemBox name="Customers" setup="Check out">
        {sample && (
          <p>
            {count(sample.requests)} checkouts in these {secondsPerSample} seconds
          </p>
        )}
      </SystemBox>
      <SystemBox
        name={`${servers} servers`}
        setup={beforeAnswerWording[beforeAnswer]}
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
      <SystemBox name="Queue" setup={usesQueue ? handoverWording[handover] : 'Not used'}>
        {sample && usesQueue && (
          <p>
            {count(sample.jobsWaiting)} jobs waiting, the oldest for {count(sample.oldestJob)} s
          </p>
        )}
      </SystemBox>
      <SystemBox
        name={workers === 1 ? '1 worker' : `${workers} workers`}
        setup={
          usesQueue
            ? `Acknowledge a job: ${lowerFirst(acknowledgeWording[acknowledge])}`
            : 'No jobs'
        }
        busy={sample?.workersBusy}
        picture={<Places count={workers} busy={sample?.workersBusy} />}
      >
        {sample && usesQueue && (
          <p>
            {percent(sample.workersBusy)} busy. {count(sample.jobsFailed)} of{' '}
            {count(sample.jobsStarted)} jobs failed
          </p>
        )}
      </SystemBox>
      <SystemBox
        name="Mail provider"
        setup={`Another company. Usually takes ${timings.sendEmail} seconds for an email`}
      >
        {sample && (
          <p>
            Takes {sample.mailSeconds} s now. {count(sample.emails)} emails so far,{' '}
            {count(sample.wrongEmails)} of them wrong
          </p>
        )}
      </SystemBox>
    </System>
  );
}

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
