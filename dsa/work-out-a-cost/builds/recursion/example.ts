const oneHalf = (n: number): number => (n <= 1 ? 1 : 1 + oneHalf(n / 2));
const twoHalves = (n: number): number => (n <= 1 ? 1 : 1 + twoHalves(n / 2) + twoHalves(n / 2));
const twoOneLess = (n: number): number => (n === 0 ? 1 : 1 + twoOneLess(n - 1) + twoOneLess(n - 1));

console.log(`One call on half of 16: ${oneHalf(16)} calls`);
console.log(`Two calls on halves of 16: ${twoHalves(16)} calls`);
console.log(`Two calls on one less than 10: ${twoOneLess(10)} calls`);
