import { createMcpHandler } from '@modelcontextprotocol/server';
import type { Schedule } from './schedule.ts';
import { createShiftServer } from './shiftTools.ts';
import { readAccessToken, type LookUpToken } from './signIn.ts';

interface Theater {
  schedule: Schedule;
  lookUpToken: LookUpToken;
  now: () => Date;
}

/** Where the endpoint is, and what a token has to be issued for. */
const address = 'https://mcp.harbor-theater.example/';

/** Responds to POST requests at that address. */
export function createMcpEndpoint({ schedule, lookUpToken, now }: Theater) {
  return async (request: Request): Promise<Response> => {
    const accessToken = await readAccessToken(request, lookUpToken);
    if (accessToken?.audience !== address) {
      return new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } });
    }
    const { volunteerId } = accessToken;
    const handler = createMcpHandler(() => createShiftServer(volunteerId, { schedule, now }));
    return handler.fetch(request);
  };
}
