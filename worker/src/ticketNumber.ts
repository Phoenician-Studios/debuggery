/** Crockford's Base32, which leaves out the letters that people mix up with others: I, L, O and U. */
const alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/** A random number such as `K7M2-9QXP`, so it doesn't show how many tickets there are. */
export function drawTicketNumber(): string {
  // 256 is a multiple of 32, so every character is as likely as the others.
  const drawn = Array.from(
    crypto.getRandomValues(new Uint8Array(8)),
    (byte) => alphabet[byte % 32],
  );
  return `${drawn.slice(0, 4).join('')}-${drawn.slice(4).join('')}`;
}
