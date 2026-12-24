/** Which lane is booked for which hour. */
export class Lanes {
  bookings = [];

  isBooked(lane, hour) {
    return this.bookings.some((booking) => booking.lane === lane && booking.hour === hour);
  }

  add(booking) {
    this.bookings.push(booking);
  }
}
