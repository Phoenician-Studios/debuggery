/** The people with a membership card. */
export class Members {
  constructor(cardNumbers) {
    this.cardNumbers = new Set(cardNumbers);
  }

  /** People without a card leave the field on the booking page empty. */
  has(cardNumber) {
    return this.cardNumbers.has(cardNumber);
  }
}
