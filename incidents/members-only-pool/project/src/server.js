import { BookingDesk } from './bookingDesk.js';

/** Starts the booking site with the settings it has at that moment. */
export function startServer({ version, settings, members, lanes, clock, log }) {
  const desk = new BookingDesk({ settings, members, lanes, clock, log });
  // In quotes, so an empty setting can be told from a missing one.
  const membersOnly = JSON.stringify(settings.MEMBERS_ONLY) ?? 'none';
  log.info('server started', { version, members_only: membersOnly });
  return desk;
}
