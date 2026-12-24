> A **key exchange** is how two computers agree on a shared secret over a connection that anyone can read. Each keeps a private number, sends a value made from it, and combines what it receives with its own number to arrive at the same key.

Your laptop is on the café's Wi-Fi, and you open a website you've never visited. The two agree on a secret key to encrypt everything, and every message they send to agree on it can be read by the whole café. How can they share a secret when nobody lets them whisper?

## Easy one way, hard the other

It starts with remainders. Take powers of 2, and keep only the remainder after dividing by 101.

```ts
let value = 1;
const remainders: number[] = [];
for (let power = 1; power <= 12; power += 1) {
  value = (value * 2) % 101;
  remainders.push(value);
}
console.log(remainders.join(' '));
```

```output
2 4 8 16 32 64 27 54 7 14 28 56
```

The powers grow steadily until they pass 101, and then they jump around. If you know the power, you can work out the remainder. If someone gives you only the remainder, there's no obvious pattern to follow, and with large numbers no fast way is known to get back to the power.

## Agreeing on a secret

Ana and Bo agree on 2 and 101 in public. Each picks a secret number, raises 2 to that power, and sends only the remainder. Then each raises what they received to their own secret power.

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
console.log('sent in public:', anaSends, boSends);

console.log('Ana gets', powerRemainder(boSends, anaSecret, 101));
console.log('Bo gets', powerRemainder(anaSends, boSecret, 101));
```

```output
sent in public: 55 47
Ana gets 82
Bo gets 82
```

They end up with the same number, and it was never sent. Ana has 2 to the power 58, raised to the power 37. Bo has 2 to the power 37, raised to the power 58. The order you multiply the powers in makes no difference, and taking remainders along the way doesn't change that. This is the Diffie–Hellman key exchange.

## What the listener can do

Someone who heard both messages needs one of the secrets. With numbers this small they can try them all.

```ts
const target = 2 ** 5 % 101;
let value = 1;
let power = 0;
while (value !== target) {
  value = (value * 2) % 101;
  power += 1;
}
console.log(power);

for (const bits of [64, 128]) {
  const years = 2 ** bits / 1e9 / (60 * 60 * 24 * 365);
  console.log(`${bits} bits: ${years.toExponential(0)} years at a billion a second`);
}
```

```output
5
64 bits: 6e+2 years at a billion a second
128 bits: 1e+22 years at a billion a second
```

Every extra bit doubles the listener's work. There are cleverer attacks than trying everything, so real numbers for this method have at least 2,048 bits. Most sites now use elliptic curves, where the same exchange is done with points on a curve and 256 bits are enough.

## Staying fast with huge powers

The laptop has to raise a number to an enormous power, and a loop that multiplies once for each step would never finish. Squaring gets there quicker: to reach the power 16, square four times. So the work grows with the number of bits in the power, which is its logarithm.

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
console.log(powerRemainder(2n, 58n, 101n).toString());
console.log(powerRemainder(3n, 10n ** 30n, 2n ** 61n - 1n).toString());
```

```output
47
763497494183106049
```

The `n` marks a `bigint`, a whole number with no size limit. The first line matches what Bo sent. The second one used a power with 31 digits and took about a hundred squarings.

## What this doesn't solve

Ana knows she shares a secret with somebody. She can't tell yet that it's Bo, and not someone in the middle who made one secret with each of them. Websites prove who they are with a certificate, which uses public keys for signatures.

And please don't use this code to protect anything. Real libraries deal with attacks that these examples ignore, such as measuring how long each step takes. A large quantum computer could also undo this math, which is why browsers now run a second kind of exchange next to it.

**Try it:** give Ana and Bo new secrets below 100. Do they still agree?
