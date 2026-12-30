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
const address = 'https://mcp.harbor-theater.example';

/** Responds to POST requests at that address. */
export function createMcpEndpoint({ schedule, lookUpToken, now }: Theater) {
  const handler = createMcpHandler(({ authInfo }) => {
    const volunteerId = authInfo?.extra?.volunteerId;
    if (typeof volunteerId !== 'string') throw new Error('No volunteer is signed in');
    return createShiftServer(volunteerId, { schedule, now });
  });

  return async (request: Request): Promise<Response> => {
    const accessToken = await readAccessToken(request, lookUpToken);
    if (accessToken?.audience !== address) {
      return new Response(null, { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } });
    }
    const { token, clientId, volunteerId } = accessToken;
    const authInfo = { token, clientId, scopes: [], extra: { volunteerId } };
    return handler.fetch(request, { authInfo });
  };
}
