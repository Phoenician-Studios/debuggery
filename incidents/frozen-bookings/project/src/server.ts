import { Bookings, type BookingRequest, type BookingResult } from './bookings.ts';
import type { Clock } from './clock.ts';
import type { ConnectionPool } from './connectionPool.ts';
import { CourtCalendar } from './courtCalendar.ts';
import { makeDeskReport } from './deskReport.ts';
import type { Log } from './log.ts';

export interface ServerDeps {
  pool: ConnectionPool;
  clock: Clock;
  log: Log;
  countVisit: () => void;
}

/** What the booking page asks for. Pages that load without trouble are counted, not logged. */
export class Server {
  private readonly deps: ServerDeps;
  private readonly bookings: Bookings;
  private readonly calendar: CourtCalendar;

  constructor(deps: ServerDeps) {
    this.deps = deps;
    this.bookings = new Bookings(deps.pool, deps.clock);
    this.calendar = new CourtCalendar(deps.pool);
    deps.log.info('server started', { free_connections: deps.pool.free });
  }

  showCourt(court: string): Promise<string[]> {
    this.deps.countVisit();
    return this.calendar.takenSlots(court);
  }

  async book(request: BookingRequest): Promise<BookingResult> {
    const { log, pool } = this.deps;
    const { court, slot, member } = request;
    const result = await this.bookings.book(request);
    const message = result === 'booked' ? 'court booked' : 'slot already taken';
    log.info(message, { court, slot, member, free_connections: pool.free });
    return result;
  }

  async report(): Promise<void> {
    const { clock, log, pool } = this.deps;
    const start = clock.now().getTime();
    await makeDeskReport(pool);
    const ms = clock.now().getTime() - start;
    log.info('desk report ready', { ms, free_connections: pool.free });
  }
}
