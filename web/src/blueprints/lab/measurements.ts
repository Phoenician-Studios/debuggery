import { count, seconds } from './format.ts';
import type { Measurement } from './lab.ts';
import type { Sample } from './report.ts';

export function requestsIn(secondsPerSample: number): Measurement<Sample> {
  return {
    id: 'requests',
    name: 'Requests',
    title: `Requests in ${secondsPerSample} seconds`,
    value: ({ requests }) => requests,
    part: { name: 'slow or failed', value: ({ poorRequests }) => poorRequests },
    format: count,
  };
}

export const responseTime: Measurement<Sample> = {
  id: 'response-time',
  name: 'Response time',
  title: '95 of 100 responses within',
  value: ({ answeredWithin }) => answeredWithin,
  format: seconds,
};
