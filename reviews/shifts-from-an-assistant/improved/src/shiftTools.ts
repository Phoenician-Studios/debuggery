import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import type { Schedule, Shift } from './schedule.ts';

interface Theater {
  schedule: Schedule;
  now: () => Date;
}

const oneDay = 24 * 60 * 60 * 1000;
const fourWeeks = 28 * oneDay;

const oneShift = z.object({ shiftId: z.string().describe('The id from one of the two lists') });

/** For the model, which has to turn a start into a day and an hour in Boston. */
const aboutTimes = 'Times are in UTC, and the theater is in Boston.';

/** An MCP server that acts for one volunteer. */
export function createShiftServer(volunteerId: string, { schedule, now }: Theater): McpServer {
  const server = new McpServer({ name: 'harbor-theater', version: '1.0.0' });

  server.registerTool(
    'find_open_shifts',
    {
      description: `Lists the shifts of the next four weeks that nobody has taken yet. ${aboutTimes}`,
      annotations: { readOnlyHint: true },
    },
    () => {
      const from = now();
      return shiftList(schedule.openShifts(from, new Date(from.getTime() + fourWeeks)));
    },
  );

  server.registerTool(
    'list_my_shifts',
    {
      description: `Lists the shifts that the volunteer has already taken. ${aboutTimes}`,
      annotations: { readOnlyHint: true },
    },
    () => shiftList(schedule.shiftsOf(volunteerId, now())),
  );

  server.registerTool(
    'take_shift',
    {
      description: 'Signs the volunteer up for an open shift.',
      inputSchema: oneShift,
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    ({ shiftId }) => {
      if (!schedule.take(shiftId, volunteerId, now())) return failure('That shift is not open.');
      return text('The shift is yours.');
    },
  );

  server.registerTool(
    'drop_shift',
    {
      description: "Gives up one of the volunteer's own shifts, so that somebody else can take it.",
      inputSchema: oneShift,
      annotations: { readOnlyHint: false, idempotentHint: true },
    },
    ({ shiftId }) => {
      const shift = schedule.shiftsOf(volunteerId, now()).find(({ id }) => id === shiftId);
      if (!shift) return failure('The volunteer has no such shift.');
      if (new Date(shift.startsAt).getTime() - now().getTime() < oneDay) {
        return failure('It starts within 24 hours. The volunteer has to call the theater.');
      }
      schedule.drop(shiftId, volunteerId);
      return text('Somebody else can take the shift now.');
    },
  );

  return server;
}

/** Without the synopsis, which the model doesn't need to help somebody pick a shift. */
function shiftList(shifts: Shift[]) {
  const short = shifts.map(({ id, job, play, startsAt }) => ({ id, job, play, startsAt }));
  return text(JSON.stringify(short));
}

function text(content: string) {
  return { content: [{ type: 'text' as const, text: content }] };
}

function failure(reason: string) {
  return { ...text(reason), isError: true };
}
