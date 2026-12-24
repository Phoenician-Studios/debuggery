import { readSwitch } from './settings.js';

/** Decides who gets a lane. */
export class BookingDesk {
  constructor({ settings, members, lanes, clock, log }) {
    this.settings = settings;
    this.isMembersOnly = readSwitch(settings, 'MEMBERS_ONLY');
    this.members = members;
    this.lanes = lanes;
    this.clock = clock;
    this.log = log;
  }

  /** Returns what the booking page should say. */
  book({ id, lane, hour, card = '' }) {
    const isMember = this.members.has(card);

    // For swim meets, like the one on November 28.
    const isTurnedAway = this.isMembersOnly && !isMember;
    if (isTurnedAway) {
      return this.refuse(id, isMember, 'members only');
    }
    if (lane > Number(this.settings.LANES)) {
      return this.refuse(id, isMember, 'no such lane');
    }
    if (this.lanes.isBooked(lane, hour)) {
      return this.refuse(id, isMember, 'already booked');
    }

    this.lanes.add({ id, lane, hour, isMember, bookedAt: this.clock.now() });
    this.log.info('lane booked', { request: id, member: yesOrNo(isMember), lane, hour });
    return 'See you at the pool!';
  }

  refuse(id, isMember, reason) {
    this.log.warn('booking refused', { request: id, member: yesOrNo(isMember), reason });
    return `Sorry, we can't book that lane: ${reason}.`;
  }
}

function yesOrNo(value) {
  return value ? 'yes' : 'no';
}
