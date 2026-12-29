> A **key exchange** is a protocol that two computers use to agree on a shared secret over a connection that others can read. Each of them keeps a private number and sends a value calculated from it, and both can combine the two into the same key.

Almost every HTTPS connection starts with one, and so do SSH and messaging apps such as Signal. Your laptop is on the Wi-Fi of a café, for example, and you open a website for the first time. The two need a key to encrypt what they send, and they've never met. Everything they say to agree on that key goes through the café's network, where somebody else can read it. If they sent the key itself, the encryption would be worthless.

You'll hardly ever write this code yourself. Knowing how it works helps when you configure a server, read a security report, or have to explain what happens when somebody opens a website.

## Easy in one direction

It starts with remainders. This takes the powers of 2 and keeps only the remainder after a division by 101:

```ts
let value = 1;
const remainders: number[] = [];
for (let power = 1; power <= 12; power += 1) {
  value = (value * 2) % 101;
  remainders.push(value);
}
console.log('Remainders:', remainders.join(', '));
```

```output
Remainders: 2, 4, 8, 16, 32, 64, 27, 54, 7, 14, 28, 56
```

They double until they pass 101, and from then on they jump around. If you know the power, you can calculate the remainder. If you only know the remainder, you can't read the power off it. For large numbers, nobody has published a fast way to get back to it, and this is called the **discrete logarithm problem**.

## Agreeing on a secret

Ana and Bo agree on the numbers 2 and 101, which everybody may know. Each of them chooses a secret number, raises 2 to that power and sends only the remainder. Then each raises what they received to the power of their own secret:

```ts
function powerRemainder(base: number, power: number, divisor: number): number {
  let result = 1;
  for (let i = 0; i < power; i += 1) result = (result * base) % divisor;
  return result;
}

const anaSecret = 37;
const boSecret = 58;

const anaSends = powerRemainder(2, anaSecret, 101);
const boSends = powerRemainder(2, boSecret, 101);
console.log('Ana sends:', anaSends);
console.log('Bo sends:', boSends);

console.log('Key that Ana calculates:', powerRemainder(boSends, anaSecret, 101));
console.log('Key that Bo calculates:', powerRemainder(anaSends, boSecret, 101));
```

```output
Ana sends: 55
Bo sends: 47
Key that Ana calculates: 82
Key that Bo calculates: 82
```

Both have the same key, and neither of them sent it. Ana calculated 2 to the power of 58, raised to the power of 37. Bo calculated 2 to the power of 37, raised to the power of 58. The order of the two powers makes no difference, and neither does taking remainders on the way. This is the **Diffie–Hellman** key exchange.

## What a listener can do

Somebody in the café has read the numbers 2, 101 and both messages. To calculate the key, they need one of the secrets. With numbers this small, they can try them all:

```ts
const sentByAna = 55;
let value = 1;
let power = 0;
while (value !== sentByAna) {
  value = (value * 2) % 101;
  power += 1;
}
console.log("Ana's secret:", power);

for (const bits of [64, 128]) {
  const years = 2 ** bits / 1e9 / (60 * 60 * 24 * 365);
  const rounded = Number(years.toPrecision(2)).toLocaleString('en-US');
  console.log(`Secret of ${bits} bits, a billion attempts a second: ${rounded} years`);
}
```

```output
Ana's secret: 37
Secret of 64 bits, a billion attempts a second: 580 years
Secret of 128 bits, a billion attempts a second: 11,000,000,000,000,000,000,000 years
```

Each additional bit doubles the work for the listener. There are better attacks than trying every power, so the numbers in real exchanges of this kind have at least 2,048 bits. Most connections now use an **elliptic curve**, where the same exchange is done with points on a curve, and 256 bits are enough.

## Calculating with huge powers

Your laptop has to raise a number to a power with hundreds of digits. A loop that multiplies once for each step would never finish. Squaring is the way out: to get to the power of 16, you square four times. The work then grows with the number of bits in the power, which is its [logarithm](/lessons/math-logarithms):

```ts
function powerRemainder(base: bigint, power: bigint, divisor: bigint): bigint {
  let result = 1n;
  let square = base % divisor;
  for (let left = power; left > 0n; left /= 2n) {
    if (left % 2n === 1n) result = (result * square) % divisor;
    square = (square * square) % divisor;
  }
  return result;
}

console.log('What Bo sends:', powerRemainder(2n, 58n, 101n).toString());
console.log('A power with 31 digits:', powerRemainder(3n, 10n ** 30n, 2n ** 61n - 1n).toString());
```

```output
What Bo sends: 47
A power with 31 digits: 763497494183106049
```

The `n` marks a `bigint`, which is an integer without a size limit. The first line is the number that Bo sent before. The second took about 100 iterations, for a power that a simple loop couldn't reach in billions of years.

## What this doesn't solve

Ana knows that she shares a key with somebody. She doesn't know that it's Bo. An attacker who controls the network could exchange one key with her and another with him, and read everything in between, which is called a **man-in-the-middle attack**. That's why a website also proves who it is, with a certificate and a digital signature.

Don't use the code on this page to protect anything. Real implementations also defend against attacks that these examples ignore, such as measuring how long each step takes. Use HTTPS, and for anything beyond that a well-known library or the browser's Web Crypto API.

A large quantum computer could solve the discrete logarithm problem. Nobody has built one that's large enough, but somebody could record encrypted traffic today and decrypt it later. Browsers therefore combine this exchange with a second one that's designed to resist quantum computers.

**Try it:** give Ana and Bo other secrets below 100. Do they still get the same key?
